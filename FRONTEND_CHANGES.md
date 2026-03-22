# Frontend Breaking Changes

Changes from the previous backend version.

---

## 1. Sandbox is now a shared node — not Sneha-only

`tool_call` and `tool_result` events can now arrive from **any** of these agents: `Priya`, `Rohan`, `Sneha`, `Vikram`.

**Action required:**
- Remove any `if agent === "Sneha"` guards on `tool_call` / `tool_result` handlers
- Move the sandbox/terminal output panel out of Sneha's section into a shared area
- Label each run with `event.agent` dynamically

---

## 2. Sandbox is opt-in — agents decide, not the pipeline

Each agent's LLM decides whether to invoke the sandbox. There is no guaranteed sandbox call per agent per iteration. The pipeline graph still has the same shape — but sandbox runs only happen if the model asks.

**Implication:** Don't rely on a fixed number of `tool_call` events per iteration.

---

## 3. Rohan's `agent_data` has new fields

```json
{
  "patched_code":   "...",
  "strategy_used":  { ... },
  "strategy_index": 0,
  "smoke_passed":   true,    // null if Rohan didn't sandbox
  "smoke_stdout":   "3\n",   // null if Rohan didn't sandbox
  "smoke_stderr":   ""       // null if Rohan didn't sandbox
}
```

`smoke_passed: null` is normal — it means Rohan was confident without running. Not an error.

---

## 4. `test_result` is still Sneha-only

`test_result` fires exactly once per iteration (from Sneha's final verdict). Use it for the iteration pass/fail badge.

`tool_result` fires multiple times across multiple agents — use it to update the shared terminal panel, not the badge.

---

## 5. `sandbox_run` is a new node in the graph

If your UI renders the pipeline graph, add `sandbox_run` as a shared infrastructure node between each agent pair. Style it differently from agent avatars (it's a tool, not a person).

```
priya_diagnose ⇄ [sandbox_run] ⇄ rohan_implement ⇄ [sandbox_run]
             ⇄ sneha_test ⇄ [sandbox_run] ⇄ vikram_review ⇄ [sandbox_run]
```

---

## 6. Graceful sandbox exhaustion messages

When an agent hits its sandbox call limit but the LLM still asked for more, the backend emits an extra `agent_chat` before the final output:

- `"Sandbox limit reached — diagnosing with the context I have."` (Priya)
- `"Sandbox limit reached — submitting the patch as-is."` (Rohan)
- `"Sandbox limit reached — submitting QA verdict with available results."` (Sneha)
- `"Sandbox limit reached — rendering verdict with available evidence."` (Vikram)

No special handling needed — these are normal `agent_chat` events. Just render them like any other message.
