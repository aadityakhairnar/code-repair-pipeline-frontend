import type { SSEEvent } from './types'

const BASE = new Date().toISOString()
const t = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString()

export interface MockEvent {
  delay: number   // ms to wait BEFORE emitting this event
  event: SSEEvent
}

const BROKEN_CODE = `def process_user_data(users):
    result = []
    for user in users:
        if user['active'] == True:
            result.append({
                'id': user['id'],
                'name': user['name'],
                'email': user.email  # Bug: should be user['email']
            })
    return result`

const PATCH_ITER1 = `def process_user_data(users):
    result = []
    for user in users:
        if user['active'] == True:
            result.append({
                'id': user['id'],
                'name': user['name'],
                'email': user['email']  # Fixed AttributeError
            })
    return result`

const PATCH_ITER2 = `def process_user_data(users):
    result = []
    for user in users:
        if user.get('active') is True:
            result.append({
                'id': user.get('id'),
                'name': user.get('name', ''),
                'email': user.get('email', '')
            })
    return result`

void BASE // suppress unused warning

export const MOCK_EVENTS: MockEvent[] = [
  // ── Connection ───────────────────────────────────────────────────────────
  {
    delay: 600,
    event: { type: 'run_started', run_id: 'mock-run-a1b2c3d4', timestamp: t(0) },
  },

  // ── Iteration 1 ──────────────────────────────────────────────────────────
  {
    delay: 300,
    event: { type: 'iteration_start', iteration: 1, max_iterations: 3, timestamp: t(900) },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Arjun', iteration: 1, timestamp: t(1400),
      message: "Alright team, we have a live bug. AttributeError on user data processing — production is affected. Priya, you're up first.",
    },
  },
  {
    delay: 700,
    event: {
      type: 'agent_chat', agent: 'Priya', iteration: 1, timestamp: t(2100),
      message: "On it. Let me run a quick sandbox probe to confirm my hypothesis before I commit to a strategy.",
    },
  },
  {
    delay: 400,
    event: {
      type: 'tool_call', agent: 'Priya', tool: 'run_code_in_sandbox', iteration: 1, timestamp: t(2500),
      args: { code: BROKEN_CODE },
    },
  },
  {
    delay: 1400,
    event: {
      type: 'tool_result', agent: 'Priya', tool: 'run_code_in_sandbox', iteration: 1, timestamp: t(3900),
      result: {
        passed: false,
        stdout: '',
        stderr: "AttributeError: 'dict' object has no attribute 'email'\n  File \"<string>\", line 8, in process_user_data",
        exit_code: 1,
      },
    },
  },
  {
    delay: 600,
    event: {
      type: 'agent_chat', agent: 'Priya', iteration: 1, timestamp: t(4500),
      message: "Confirmed. Line 8 uses dot notation on a dict — `user.email` should be `user['email']`. I have two strategies: a minimal fix and a defensive rewrite with `.get()` fallbacks.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'agent_data', agent: 'Priya', iteration: 1, timestamp: t(4800),
      payload: {
        diagnosis: {
          error_type: 'AttributeError',
          root_cause: "Line 8 uses attribute access `user.email` on a dict. Dicts require subscript notation `user['email']`.",
          summary: 'Incorrect attribute access on dict object in list comprehension body.',
          affected_lines: [8],
        },
        fix_strategies: [
          {
            id: 1,
            approach: "Replace `user.email` with `user['email']` — minimal one-line fix",
            rationale: 'Fastest patch, preserves existing structure, unblocks production now.',
            priority: 1,
          },
          {
            id: 2,
            approach: 'Rewrite with `.get()` accessors and empty-string fallbacks throughout',
            rationale: 'Defensive — handles missing keys gracefully, prevents future KeyErrors on incomplete user objects.',
            priority: 2,
          },
        ],
      },
    },
  },
  {
    delay: 800,
    event: {
      type: 'agent_chat', agent: 'Rohan', iteration: 1, timestamp: t(5600),
      message: "Got Priya's analysis. Going with strategy 1 — the minimal fix. Applying it now.",
    },
  },
  {
    delay: 900,
    event: {
      type: 'agent_data', agent: 'Rohan', iteration: 1, timestamp: t(6500),
      payload: {
        patched_code: PATCH_ITER1,
        strategy_used: {
          id: 1,
          approach: "Replace `user.email` with `user['email']` — minimal one-line fix",
          rationale: 'Fastest patch, preserves existing structure, unblocks production now.',
          priority: 1,
        },
        strategy_index: 0,
        smoke_passed: true,
        smoke_stdout: '[{\'id\': 1, \'name\': \'Alice\', \'email\': \'alice@example.com\'}]\n',
        smoke_stderr: '',
      },
    },
  },
  {
    delay: 400,
    event: {
      type: 'agent_chat', agent: 'Rohan', iteration: 1, timestamp: t(6900),
      message: "Patch applied. My local smoke test passed with a basic case. Handing off to Sneha for full QA.",
    },
  },
  {
    delay: 700,
    event: {
      type: 'agent_chat', agent: 'Sneha', iteration: 1, timestamp: t(7600),
      message: "Running the full test suite — I'll check normal cases, missing fields, and the inactive user filter.",
    },
  },
  {
    delay: 400,
    event: {
      type: 'tool_call', agent: 'Sneha', tool: 'run_code_in_sandbox', iteration: 1, timestamp: t(8000),
      args: { code: PATCH_ITER1 },
    },
  },
  {
    delay: 1600,
    event: {
      type: 'tool_result', agent: 'Sneha', tool: 'run_code_in_sandbox', iteration: 1, timestamp: t(9600),
      result: {
        passed: false,
        stdout: '',
        stderr: "KeyError: 'email'\n  File \"<string>\", line 8, in process_user_data\nTest case: user with no email field",
        exit_code: 1,
      },
    },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Sneha', iteration: 1, timestamp: t(10100),
      message: "The basic case passes, but users with missing `email` fields throw a KeyError. Rohan's patch fixes the original bug but doesn't handle incomplete user objects.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'agent_data', agent: 'Sneha', iteration: 1, timestamp: t(10400),
      payload: {
        passed: false,
        exit_code: 1,
        stdout: '',
        stderr: "KeyError: 'email'\n  File \"<string>\", line 8\nTest case: user with no email field",
        edge_case_concerns: [
          "Users with missing 'email' key cause KeyError",
          "Users with missing 'name' key also unprotected",
          "No handling for None values in user dict",
        ],
        qa_notes: 'Patch resolves AttributeError but exposes latent KeyError on incomplete user objects.',
      },
    },
  },
  {
    delay: 300,
    event: {
      type: 'test_result', iteration: 1, timestamp: t(10700),
      passed: false, stdout: '', stderr: "KeyError: 'email'", exit_code: 1,
    },
  },
  {
    delay: 600,
    event: {
      type: 'agent_chat', agent: 'Vikram', iteration: 1, timestamp: t(11300),
      message: "I'm seeing the same thing. The fix is directionally correct but incomplete. We need Priya's strategy 2.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'agent_data', agent: 'Vikram', iteration: 1, timestamp: t(11600),
      payload: {
        verdict: 'retry_different',
        quality_score: 4,
        notes: 'Correct fix for the explicit bug but leaves adjacent KeyError risk unaddressed. Strategy 2 is the right call.',
        specific_issues: [
          "user['email'] not guarded against missing key",
          "user['name'] and user['id'] also vulnerable to missing keys",
          'No input validation at function boundary',
        ],
      },
    },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Arjun', iteration: 1, timestamp: t(12100),
      message: "Vikram's right. Strategy 1 was too narrow. Let's go with Priya's defensive rewrite. Rohan, strategy 2.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'routing_decision', agent: 'Arjun', decision: 'retry_different', iteration: 1, timestamp: t(12400),
      reason: 'Strategy 1 fixed the surface AttributeError but exposed a deeper KeyError vulnerability. Strategy 2 addresses both with defensive .get() accessors.',
    },
  },

  // ── Hint (simulated mid-stream) ───────────────────────────────────────────
  {
    delay: 700,
    event: {
      type: 'hint_acknowledged', agent: 'Arjun', iteration: 1, timestamp: t(13100),
      hint: 'make sure the email field has a proper empty string fallback, not None',
      message: "Got your hint — I'll make sure Rohan uses empty string fallbacks, not None, for the email and name fields.",
    },
  },

  // ── Iteration 2 ──────────────────────────────────────────────────────────
  {
    delay: 500,
    event: { type: 'iteration_start', iteration: 2, max_iterations: 3, timestamp: t(13600) },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Arjun', iteration: 2, timestamp: t(14100),
      message: "Iteration 2. Rohan, implement strategy 2 — defensive `.get()` accessors everywhere, empty-string fallbacks on email and name.",
    },
  },
  {
    delay: 600,
    event: {
      type: 'agent_chat', agent: 'Priya', iteration: 2, timestamp: t(14700),
      message: "Strategy 2 is a clean rewrite. The key insight: use `.get('active') is True` to handle missing active fields too.",
    },
  },
  {
    delay: 700,
    event: {
      type: 'agent_chat', agent: 'Rohan', iteration: 2, timestamp: t(15400),
      message: "On it. Rewriting with `.get()` on every field access. Using `''` as fallback for email and name as Arjun specified.",
    },
  },
  {
    delay: 1000,
    event: {
      type: 'agent_data', agent: 'Rohan', iteration: 2, timestamp: t(16400),
      payload: {
        patched_code: PATCH_ITER2,
        strategy_used: {
          id: 2,
          approach: 'Rewrite with `.get()` accessors and empty-string fallbacks throughout',
          rationale: 'Defensive — handles missing keys gracefully, prevents future KeyErrors on incomplete user objects.',
          priority: 2,
        },
        strategy_index: 1,
        smoke_passed: true,
        smoke_stdout: "[{'id': 1, 'name': 'Alice', 'email': 'alice@example.com'}, {'id': 2, 'name': '', 'email': ''}]\n",
        smoke_stderr: '',
      },
    },
  },
  {
    delay: 400,
    event: {
      type: 'agent_chat', agent: 'Rohan', iteration: 2, timestamp: t(16800),
      message: "Done. Smoke test passes including a user with all fields missing. Sending to Sneha.",
    },
  },
  {
    delay: 600,
    event: {
      type: 'agent_chat', agent: 'Sneha', iteration: 2, timestamp: t(17400),
      message: "Running the full suite again — same test cases plus a few new edge cases from last iteration.",
    },
  },
  {
    delay: 400,
    event: {
      type: 'tool_call', agent: 'Sneha', tool: 'run_code_in_sandbox', iteration: 2, timestamp: t(17800),
      args: { code: PATCH_ITER2 },
    },
  },
  {
    delay: 1500,
    event: {
      type: 'tool_result', agent: 'Sneha', tool: 'run_code_in_sandbox', iteration: 2, timestamp: t(19300),
      result: {
        passed: true,
        stdout: "[{'id': 1, 'name': 'Alice', 'email': 'alice@example.com'}]\n[]\n[{'id': 2, 'name': '', 'email': ''}]\nAll 6 test cases passed.\n",
        stderr: '',
        exit_code: 0,
      },
    },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Sneha', iteration: 2, timestamp: t(19800),
      message: "All 6 test cases pass. Normal users, inactive users, missing email, missing name, empty input, None active field — all handled correctly.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'agent_data', agent: 'Sneha', iteration: 2, timestamp: t(20100),
      payload: {
        passed: true,
        exit_code: 0,
        stdout: "All 6 test cases passed.\n",
        stderr: '',
        edge_case_concerns: [],
        qa_notes: 'Full pass. Defensive .get() pattern handles all tested edge cases cleanly.',
      },
    },
  },
  {
    delay: 300,
    event: {
      type: 'test_result', iteration: 2, timestamp: t(20400),
      passed: true, stdout: "All 6 test cases passed.\n", stderr: '', exit_code: 0,
    },
  },
  {
    delay: 600,
    event: {
      type: 'agent_chat', agent: 'Vikram', iteration: 2, timestamp: t(21000),
      message: "Clean implementation. Minimal surface change, correct semantics, well-guarded. No regressions. I'm approving this.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'agent_data', agent: 'Vikram', iteration: 2, timestamp: t(21300),
      payload: {
        verdict: 'approve',
        quality_score: 9,
        notes: 'Correct, minimal, and defensive. The .get() pattern is idiomatic Python for this use case. Approving.',
        specific_issues: [],
      },
    },
  },
  {
    delay: 500,
    event: {
      type: 'agent_chat', agent: 'Arjun', iteration: 2, timestamp: t(21800),
      message: "Vikram approved. Great teamwork — two iterations, clean fix. Closing the incident.",
    },
  },
  {
    delay: 300,
    event: {
      type: 'routing_decision', agent: 'Arjun', decision: 'fixed', iteration: 2, timestamp: t(22100),
      reason: 'Strategy 2 passed all QA tests and received Vikram\'s approval. Pipeline complete.',
    },
  },
  {
    delay: 400,
    event: {
      type: 'pipeline_complete',
      status: 'fixed',
      run_id: 'mock-run-a1b2c3d4',
      final_code: PATCH_ITER2,
      total_iterations: 2,
      timestamp: t(22500),
    },
  },
]

export const MOCK_SUBMITTED_CODE = BROKEN_CODE
export const MOCK_ERROR_MSG = "AttributeError: 'dict' object has no attribute 'email'"
export const MOCK_EXPECTED = 'process_user_data should return a list of dicts with id, name, email for active users only'
