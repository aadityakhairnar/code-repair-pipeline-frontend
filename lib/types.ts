export type AgentName = 'Arjun' | 'Priya' | 'Rohan' | 'Sneha' | 'Vikram'

export type PipelineStatus = 'idle' | 'connecting' | 'running' | 'fixed' | 'escalated' | 'error'

export interface ChatMessage {
  id: string
  type: 'agent' | 'system'
  agent?: AgentName
  message: string
  iteration?: number
  timestamp: string
}

export interface TerminalLine {
  id: string
  type: 'separator' | 'stdout' | 'stderr' | 'info'
  content: string
  iteration?: number
}

export interface FixStrategy {
  id: number
  approach: string
  rationale: string
  priority: number
}

export interface TestResult {
  passed: boolean
  stdout: string
  stderr: string
  exit_code: number
  iteration?: number
}

export interface VikramVerdict {
  verdict: 'approve' | 'retry_same' | 'retry_different' | 'rediagnose'
  quality_score: number
  notes: string
  specific_issues: string[]
}

export interface RoutingDecision {
  decision: string
  reason: string
  iteration: number
}

export interface AttemptHistoryItem {
  iteration: number
  strategy_index: number
  strategy: FixStrategy
  patched_code: string
  test_result: TestResult
  review: VikramVerdict
}

// SSE Event payload types

export interface RunStartedEvent {
  type: 'run_started'
  run_id: string
  timestamp: string
}

export interface IterationStartEvent {
  type: 'iteration_start'
  iteration: number
  max_iterations: number
  timestamp: string
}

export interface AgentChatEvent {
  type: 'agent_chat'
  agent: AgentName
  message: string
  iteration: number
  timestamp: string
}

export interface PriyaPayload {
  diagnosis: {
    error_type: string
    root_cause: string
    summary: string
    affected_lines: number[]
  }
  fix_strategies: FixStrategy[]
}

export interface RohanPayload {
  patched_code: string
  strategy_used: FixStrategy
  strategy_index: number
  smoke_passed: boolean | null
  smoke_stdout: string | null
  smoke_stderr: string | null
}

export interface SnehaPayload {
  passed: boolean
  exit_code: number
  stdout: string
  stderr: string
  edge_case_concerns: string[]
  qa_notes: string
}

export type VikramPayload = VikramVerdict

export interface AgentDataEvent {
  type: 'agent_data'
  agent: AgentName
  payload: PriyaPayload | RohanPayload | SnehaPayload | VikramPayload
  iteration: number
  timestamp: string
}

export interface ToolCallEvent {
  type: 'tool_call'
  agent: AgentName
  tool: string
  args: Record<string, unknown>
  iteration: number
  timestamp: string
}

export interface ToolResultEvent {
  type: 'tool_result'
  agent: AgentName
  tool: string
  result: {
    passed: boolean
    stdout: string
    stderr: string
    exit_code: number
  }
  iteration: number
  timestamp: string
}

export interface TestResultEvent {
  type: 'test_result'
  passed: boolean
  stdout: string
  stderr: string
  exit_code: number
  iteration: number
  timestamp: string
}

export interface RoutingDecisionEvent {
  type: 'routing_decision'
  agent: AgentName
  decision: string
  reason: string
  iteration: number
  timestamp: string
}

export interface HintAcknowledgedEvent {
  type: 'hint_acknowledged'
  agent: AgentName
  message: string
  hint: string
  iteration: number
  timestamp: string
}

export interface PipelineCompleteEvent {
  type: 'pipeline_complete'
  status: 'fixed'
  run_id: string
  final_code: string
  total_iterations: number
  timestamp: string
}

export interface PipelineEscalatedEvent {
  type: 'pipeline_escalated'
  status: 'escalated'
  run_id: string
  reason: string
  best_code: string
  attempt_history: AttemptHistoryItem[]
  timestamp: string
}

export interface PipelineErrorEvent {
  type: 'pipeline_error'
  error: string
  run_id: string
  timestamp: string
}

export type SSEEvent =
  | RunStartedEvent
  | IterationStartEvent
  | AgentChatEvent
  | AgentDataEvent
  | ToolCallEvent
  | ToolResultEvent
  | TestResultEvent
  | RoutingDecisionEvent
  | HintAcknowledgedEvent
  | PipelineCompleteEvent
  | PipelineEscalatedEvent
  | PipelineErrorEvent
