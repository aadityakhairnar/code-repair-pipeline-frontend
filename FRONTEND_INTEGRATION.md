# Backend Integration Guide — Autonomous Self-Healing Code Pipeline

## Base URL

```
http://localhost:8000
```

CORS is open (`*`) — no extra headers needed from the frontend.

---

## Endpoints

### `POST /repair`
Submit broken Python code. Returns a **Server-Sent Events (SSE) stream** that delivers live updates as each agent works.

**Request body**
```json
{
  "code": "def add(a, b):\n    return a - b",
  "max_iterations": 5,
  "error_message": "TypeError: unsupported operand type(s) for -: 'int' and 'str'",
  "expected_behavior": "add(1, 2) should return 3"
}
```

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `code` | `string` | Yes | — | The broken Python code to fix |
| `max_iterations` | `number` | No | `5` | Hard cap on repair attempts before escalation |
| `error_message` | `string` | No | `null` | The exact error or traceback the user sees. Helps Priya diagnose faster. |
| `expected_behavior` | `string` | No | `null` | What the code should do when correct. Shared with Priya and Rohan. |

**Response**
- Content-Type: `text/event-stream`
- Each event is a line: `data: <json>\n\n`
- The response header `X-Run-ID` also carries the `run_id`

---

### `POST /hint`
Send a message to Arjun mid-execution. The hint is picked up at the next routing checkpoint.

**Request body**
```json
{
  "run_id": "uuid-from-run_started-event",
  "message": "Focus on the async handling, I think that's the real issue"
}
```

**Response**
```json
{ "status": "ok", "message": "Hint received. Arjun will factor it into the next routing decision." }
```
or if the run is already finished:
```json
{ "status": "error", "message": "Run not found or already complete." }
```

> **Timing**: The hint is buffered. It won't interrupt a running node — Arjun picks it up the next time he makes a routing decision. Only the most recent hint is kept; sending two hints quickly means only the second one is used.

---

### `GET /health`
Liveness check.

**Response**
```json
{ "status": "ok", "active_runs": 2 }
```

---

## Architecture: Shared Sandbox Node

The sandbox (Wandbox code execution) is a **shared LangGraph tool node** — not a private tool belonging to Sneha. All four developer agents use it:

| Agent | When they use the sandbox | What they run |
|---|---|---|
| **Priya** | Before diagnosing (first diagnosis only) | Original broken code — to see the actual runtime error |
| **Rohan** | After generating the patch | Patched code — smoke-test before hand-off |
| **Sneha** | Up to 2 rounds: basic run + optional edge cases | Patched code, then edge-case test code |
| **Vikram** | Before reviewing | Patched code — independent verification |

`tool_call` and `tool_result` events can therefore arrive from any of these agents, not just Sneha. The `agent` field tells you who triggered the run.

---

## SSE Event Reference

Every event is a JSON object delivered as `data: <json>\n\n`.
Every event has a `"timestamp"` field (ISO 8601 UTC string).

### Connecting (JavaScript)

```js
// EventSource only supports GET — use fetch for POST + SSE:
const response = await fetch('http://localhost:8000/repair', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: brokenCode, max_iterations: 5 }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { value, done } = await reader.read();
  if (done) break;

  const text = decoder.decode(value);
  for (const line of text.split('\n')) {
    if (line.startsWith('data: ')) {
      const event = JSON.parse(line.slice(6));
      handleEvent(event);
    }
  }
}
```

---

### Event Types

#### `run_started`
First event in every stream. **Save `run_id` immediately** — you need it to send hints.

```json
{
  "type":      "run_started",
  "run_id":    "3f7a1b2c-...",
  "timestamp": "2026-03-15T10:00:00.000Z"
}
```

---

#### `iteration_start`
Fired at the beginning of each repair iteration, including the first one.

```json
{
  "type":           "iteration_start",
  "iteration":      1,
  "max_iterations": 5,
  "timestamp":      "2026-03-15T10:00:00.100Z"
}
```

---

#### `agent_chat`
A Slack-style in-persona message from one of the five agents. Render these in the chat UI.

```json
{
  "type":      "agent_chat",
  "agent":     "Priya",
  "message":   "Null dereference on line 12 — classic. I've got three ways to fix this.",
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:01.200Z"
}
```

| `agent` values | Role |
|---|---|
| `"Arjun"` | Engineering Manager — orchestrates, routes, acknowledges hints |
| `"Priya"` | Senior Developer — diagnosis and strategy |
| `"Rohan"` | Junior Developer — implementation |
| `"Sneha"` | QA Engineer — testing |
| `"Vikram"` | Code Reviewer — quality verdict |

---

#### `agent_data`
Structured technical output from an agent. Different `agent` values carry different `payload` shapes.

```json
{
  "type":      "agent_data",
  "agent":     "Priya",
  "payload":   { ... },
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:01.300Z"
}
```

**Priya's payload**
```json
{
  "diagnosis": {
    "error_type":     "NameError",
    "root_cause":     "Variable 'result' used before assignment in the else branch",
    "summary":        "The else branch skips the assignment, leaving result undefined",
    "affected_lines": [8, 14]
  },
  "fix_strategies": [
    { "id": 1, "approach": "Initialise result to None before the if/else", "rationale": "Safest — guarantees assignment on all paths", "priority": 1 },
    { "id": 2, "approach": "Move the assignment into both branches explicitly", "rationale": "More explicit but more verbose", "priority": 2 }
  ]
}
```

> Priya's `agent_data` is emitted after the sandbox run, so it includes diagnosis informed by the actual runtime error.

---

**Rohan's payload**
```json
{
  "patched_code":   "def add(a, b):\n    return a + b\n",
  "strategy_used":  { "id": 1, "approach": "...", "rationale": "...", "priority": 1 },
  "strategy_index": 0,
  "smoke_passed":   true,
  "smoke_stdout":   "3\n",
  "smoke_stderr":   ""
}
```

| Field | Description |
|---|---|
| `strategy_index` | Zero-based position in Priya's `fix_strategies` list |
| `smoke_passed` | Whether Rohan's own sandbox run passed. `null` if Rohan decided not to sandbox. |
| `smoke_stdout` / `smoke_stderr` | Output from Rohan's sandbox run. `null` if no sandbox was run. |

> The sandbox is opt-in — Rohan's LLM decides whether to run it. `smoke_passed: null` is normal and means Rohan was confident without running. `smoke_passed: false` does not stop the pipeline — Sneha still runs full QA.

---

**Sneha's payload**
```json
{
  "passed":             false,
  "exit_code":          1,
  "stdout":             "",
  "stderr":             "TypeError: unsupported operand type(s) for +: 'int' and 'str'",
  "edge_case_concerns": [
    "Does not handle None inputs",
    "No validation for non-numeric types"
  ],
  "qa_notes": "Patch fails on mixed-type inputs; core fix is incomplete."
}
```

`edge_case_concerns` is an empty list when Sneha finds no issues. `qa_notes` is her one-sentence overall verdict.

---

**Vikram's payload**
```json
{
  "verdict":         "approve",
  "quality_score":   8,
  "notes":           "Fix is correct and minimal. No regressions.",
  "specific_issues": []
}
```

Possible `verdict` values: `"approve"` · `"retry_same"` · `"retry_different"` · `"rediagnose"`

---

#### `tool_call`
An agent is about to invoke the Wandbox sandbox. Show this as "running code..." in the UI.

> **Breaking change from previous version**: `agent` is no longer always `"Sneha"`. It can be `"Priya"`, `"Rohan"`, `"Sneha"`, or `"Vikram"`. Do not hardcode the agent name — use the `agent` field dynamically.

```json
{
  "type":      "tool_call",
  "agent":     "Rohan",
  "tool":      "run_code_in_sandbox",
  "args":      { "code": "def add(a, b):\n    return a + b\n" },
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:03.000Z"
}
```

---

#### `tool_result`
Raw result from the Wandbox sandbox execution.

```json
{
  "type":      "tool_result",
  "agent":     "Rohan",
  "tool":      "run_code_in_sandbox",
  "result": {
    "passed":    true,
    "stdout":    "3\n",
    "stderr":    "",
    "exit_code": 0
  },
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:04.200Z"
}
```

---

#### `test_result`
Clean pass/fail summary — emitted only once per iteration by Sneha after her final QA run. Use this for the iteration pass/fail badge.

```json
{
  "type":      "test_result",
  "passed":    true,
  "stdout":    "3\n",
  "stderr":    "",
  "exit_code": 0,
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:04.210Z"
}
```

> `tool_result` carries every individual sandbox execution. `test_result` is Sneha's single formal verdict per iteration. Show the terminal panel on `tool_result`; update the pass/fail badge on `test_result`.

---

#### `routing_decision`
Arjun's explicit routing choice after each review cycle.

```json
{
  "type":      "routing_decision",
  "agent":     "Arjun",
  "decision":  "retry_different",
  "reason":    "Strategy 1 failed on type coercion — trying approach 2.",
  "iteration": 1,
  "timestamp": "2026-03-15T10:00:05.000Z"
}
```

| `decision` | Meaning |
|---|---|
| `"retry_same"` | Same strategy again (usually after a hint) |
| `"retry_different"` | Next strategy from Priya's list |
| `"rediagnose"` | Full rediagnosis — back to Priya |
| `"fixed"` | Approved — pipeline ending successfully |
| `"escalated"` | Iteration cap hit — pipeline ending with best attempt |

---

#### `hint_acknowledged`
Arjun confirms he received the user's hint.

```json
{
  "type":      "hint_acknowledged",
  "agent":     "Arjun",
  "message":   "Got it — I'll make sure Priya focuses on the async path next.",
  "hint":      "the async part is the real problem",
  "iteration": 2,
  "timestamp": "2026-03-15T10:00:07.000Z"
}
```

---

#### `pipeline_complete` ⚡ Terminal
The code is fixed. **Close the SSE connection after receiving this.**

```json
{
  "type":             "pipeline_complete",
  "status":           "fixed",
  "run_id":           "3f7a1b2c-...",
  "final_code":       "def add(a, b):\n    return a + b\n",
  "total_iterations": 2,
  "timestamp":        "2026-03-15T10:00:08.000Z"
}
```

---

#### `pipeline_escalated` ⚡ Terminal
The pipeline hit the iteration cap without a fix. Returns the best attempt found. **Close the SSE connection after receiving this.**

```json
{
  "type":    "pipeline_escalated",
  "status":  "escalated",
  "run_id":  "3f7a1b2c-...",
  "reason":  "Reached maximum iterations (5)",
  "best_code": "def add(a, b):\n    return a + b  # partial fix",
  "attempt_history": [
    {
      "iteration":      1,
      "strategy_index": 0,
      "strategy":       { "id": 1, "approach": "...", "rationale": "...", "priority": 1 },
      "patched_code":   "...",
      "test_result":    { "passed": false, "stdout": "", "stderr": "...", "exit_code": 1 },
      "review":         { "verdict": "retry_different", "quality_score": 4, "notes": "...", "specific_issues": [] }
    }
  ],
  "timestamp": "2026-03-15T10:00:20.000Z"
}
```

---

#### `pipeline_error` ⚡ Terminal
An unexpected exception occurred (network failure, LLM error, timeout). **Close the SSE connection after receiving this.**

```json
{
  "type":      "pipeline_error",
  "error":     "Execution timeout",
  "run_id":    "3f7a1b2c-...",
  "timestamp": "2026-03-15T10:03:00.000Z"
}
```

---

## Event Flow Diagram

```
POST /repair
    │
    ▼
run_started                          ← save run_id here
    │
    ▼
iteration_start (iteration=1)
    │
    ├─ agent_chat  (Priya)           ← "Running the original code first..."
    ├─ tool_call   (Priya)           ← sandbox: original code
    ├─ tool_result (Priya)           ← actual runtime error
    ├─ agent_chat  (Priya)           ← diagnosis message
    ├─ agent_data  (Priya)           ← { diagnosis, fix_strategies }
    │
    ├─ agent_chat  (Rohan)           ← "Implementing strategy 1..."
    ├─ tool_call   (Rohan)           ← sandbox: patched code (smoke test)
    ├─ tool_result (Rohan)           ← smoke test output
    ├─ agent_data  (Rohan)           ← { patched_code, strategy_used, smoke_passed, ... }
    ├─ agent_chat  (Rohan)           ← "Smoke test passed — handing off to Sneha."
    │
    ├─ agent_chat  (Sneha)           ← "Running the patch now..."
    ├─ tool_call   (Sneha)           ← sandbox: patched code (round 1)
    ├─ tool_result (Sneha)           ← round 1 output
    ├─ [optional] agent_chat (Sneha) ← "Basic run passed — pushing edge cases..."
    ├─ [optional] tool_call  (Sneha) ← sandbox: edge case code (round 2)
    ├─ [optional] tool_result(Sneha) ← round 2 output
    ├─ agent_data  (Sneha)           ← { passed, exit_code, stdout, stderr, edge_case_concerns, qa_notes }
    ├─ test_result                   ← { passed: true/false, ... }  ← use for pass/fail badge
    │
    ├─ agent_chat  (Vikram)          ← "Running the patch myself before I sign off..."
    ├─ tool_call   (Vikram)          ← sandbox: patched code (independent check)
    ├─ tool_result (Vikram)          ← Vikram's own run output
    ├─ agent_chat  (Vikram)          ← review verdict message
    ├─ agent_data  (Vikram)          ← { verdict, quality_score, notes, specific_issues }
    │
    ├─ agent_chat  (Arjun)           ← routing message
    ├─ routing_decision              ← { decision, reason }
    │
    ├─── if NOT fixed ──────────────────────────────────────────────────┐
    │       iteration_start (iteration=2)                               │
    │       ... (repeat agent sequence — Priya skips sandbox on        │
    │            rediagnosis since she has attempt_history context) ... │
    │       routing_decision                                            │
    │       ... up to max_iterations ...                                │
    │                                                                   │
    ├─── if fixed ──────────────────────────────────────────────────────┤
    │       pipeline_complete  ← TERMINAL                               │
    │                                                                   │
    └─── if cap hit ────────────────────────────────────────────────────┘
            pipeline_escalated  ← TERMINAL

    [any time, between iterations]
    POST /hint  →  hint_acknowledged (appears in stream)
```

---

## Frontend Changes Required

If you have an existing frontend from a prior version of this backend, the following changes are needed:

### 1. Sandbox panel is now global — not Sneha-specific

Previously `tool_call` / `tool_result` only came from Sneha. Now they come from Priya, Rohan, Sneha, and Vikram.

- **Move the terminal/sandbox output panel** out of Sneha's section into a shared area (e.g. a global "Sandbox" panel or inline within each agent's activity feed).
- Label each sandbox run with the agent name from `event.agent`.
- Do **not** hardcode `agent === "Sneha"` when handling these events.

### 2. Rohan's `agent_data` has new fields

Rohan now emits `smoke_passed`, `smoke_stdout`, `smoke_stderr` in his payload. You can optionally show a small "smoke test: ✓/✗" indicator under Rohan's patch before Sneha's full QA result arrives.

### 3. `test_result` is still Sneha-only

`test_result` is emitted exactly once per iteration by Sneha after her final sandbox run. Use it for the iteration-level pass/fail badge. Do not use `tool_result` for this — it fires multiple times per iteration across multiple agents.

### 4. Graph visualisation needs the `sandbox_run` node

If your frontend renders the pipeline graph:

```
arjun_init → priya_diagnose ⇄ [sandbox_run] → rohan_implement ⇄ [sandbox_run]
          → sneha_test ⇄ [sandbox_run] → vikram_review ⇄ [sandbox_run] → arjun_route
```

`sandbox_run` is a shared node, not an agent. Style it differently (e.g. as a tool/infrastructure node rather than an agent avatar).

### 5. Priya's first message is now always "running original code"

On first diagnosis, Priya's first `agent_chat` will be the sandbox-request message ("Running the original code first..."), followed by `tool_call` / `tool_result`, followed by her actual diagnosis `agent_chat` and `agent_data`. On **rediagnosis**, she skips the sandbox and goes straight to the diagnosis message.

---

## Recommended UI State Machine

```
IDLE
  │  user submits code
  ▼
CONNECTING
  │  run_started received → store run_id
  ▼
RUNNING
  │  render agent_chat messages as they arrive
  │  show iteration_start as progress indicator
  │  show tool_call / tool_result in global sandbox panel (labelled by agent)
  │  show test_result as iteration pass/fail badge (Sneha only)
  │  allow user to type hint → POST /hint
  │
  ├─ pipeline_complete   → show final_code, transition to FIXED
  ├─ pipeline_escalated  → show best_code + attempt history, transition to ESCALATED
  └─ pipeline_error      → show error message, transition to ERROR
```

---

## Quick Reference — Terminal Events

| Event | Connection action | Key field |
|---|---|---|
| `pipeline_complete` | Close SSE stream | `final_code` |
| `pipeline_escalated` | Close SSE stream | `best_code`, `attempt_history` |
| `pipeline_error` | Close SSE stream | `error` |

All three set a terminal state — the backend has already stopped processing. No further events will arrive.

---

## Running the Backend

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Configure environment
cp .env.example .env
# Fill in: GOOGLE_API_KEY, LANGCHAIN_API_KEY

# 3. Start server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The server must be started from the `Backend/` directory.
