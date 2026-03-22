import { create } from 'zustand'
import type {
  AgentName,
  PipelineStatus,
  ChatMessage,
  TerminalLine,
  FixStrategy,
  TestResult,
  VikramVerdict,
  RoutingDecision,
  AttemptHistoryItem,
} from '@/lib/types'

let idCounter = 0
function genId(): string {
  return `${Date.now()}-${++idCounter}`
}

interface PipelineState {
  status: PipelineStatus
  runId: string | null
  currentIteration: number
  maxIterations: number
  activeAgent: AgentName | null
  messages: ChatMessage[]
  submittedCode: string
  submittedErrorMsg: string
  submittedExpected: string
  patchedCode: string | null
  finalCode: string | null
  terminalLines: TerminalLine[]
  fixStrategies: FixStrategy[] | null
  latestTestResult: TestResult | null
  latestVikramVerdict: VikramVerdict | null
  lastRoutingDecision: RoutingDecision | null
  attemptHistory: AttemptHistoryItem[]
  activeTab: 'code' | 'terminal'
  tabNotifications: { code: boolean; terminal: boolean }

  setStatus: (status: PipelineStatus) => void
  setRunId: (runId: string) => void
  setActiveAgent: (agent: AgentName | null) => void
  addMessage: (msg: Omit<ChatMessage, 'id'>) => void
  addSystemMessage: (content: string) => void
  setIteration: (n: number, max: number) => void
  setPatchedCode: (code: string) => void
  setFinalCode: (code: string) => void
  setSubmittedCode: (code: string) => void
  setSubmittedMeta: (errorMsg: string, expected: string) => void
  addTerminalLine: (line: Omit<TerminalLine, 'id'>) => void
  setFixStrategies: (strategies: FixStrategy[]) => void
  setLatestTestResult: (result: TestResult) => void
  setVikramVerdict: (verdict: VikramVerdict) => void
  setRoutingDecision: (decision: RoutingDecision) => void
  setAttemptHistory: (history: AttemptHistoryItem[]) => void
  setActiveTab: (tab: 'code' | 'terminal') => void
  clearTabNotification: (tab: 'code' | 'terminal') => void
  setTabNotification: (tab: 'code' | 'terminal') => void
  resetPipeline: () => void
}

const initialState = {
  status: 'idle' as PipelineStatus,
  runId: null,
  currentIteration: 0,
  maxIterations: 5,
  activeAgent: null,
  messages: [],
  submittedCode: '',
  submittedErrorMsg: '',
  submittedExpected: '',
  patchedCode: null,
  finalCode: null,
  terminalLines: [],
  fixStrategies: null,
  latestTestResult: null,
  latestVikramVerdict: null,
  lastRoutingDecision: null,
  attemptHistory: [],
  activeTab: 'code' as const,
  tabNotifications: { code: false, terminal: false },
}

export const usePipelineStore = create<PipelineState>((set) => ({
  ...initialState,

  setStatus: (status) => set({ status }),
  setRunId: (runId) => set({ runId }),
  setActiveAgent: (activeAgent) => set({ activeAgent }),

  addMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages, { ...msg, id: genId() }],
    })),

  addSystemMessage: (content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: genId(),
          type: 'system',
          message: content,
          timestamp: new Date().toISOString(),
        },
      ],
    })),

  setIteration: (n, max) =>
    set({ currentIteration: n, maxIterations: max }),

  setPatchedCode: (patchedCode) => set({ patchedCode }),
  setFinalCode: (finalCode) => set({ finalCode }),
  setSubmittedCode: (submittedCode) => set({ submittedCode }),
  setSubmittedMeta: (submittedErrorMsg, submittedExpected) =>
    set({ submittedErrorMsg, submittedExpected }),

  addTerminalLine: (line) =>
    set((state) => ({
      terminalLines: [...state.terminalLines, { ...line, id: genId() }],
    })),

  setFixStrategies: (fixStrategies) => set({ fixStrategies }),
  setLatestTestResult: (latestTestResult) => set({ latestTestResult }),
  setVikramVerdict: (latestVikramVerdict) => set({ latestVikramVerdict }),
  setRoutingDecision: (lastRoutingDecision) => set({ lastRoutingDecision }),
  setAttemptHistory: (attemptHistory) => set({ attemptHistory }),

  setActiveTab: (activeTab) => set({ activeTab }),

  clearTabNotification: (tab) =>
    set((state) => ({
      tabNotifications: { ...state.tabNotifications, [tab]: false },
    })),

  setTabNotification: (tab) =>
    set((state) => ({
      tabNotifications: { ...state.tabNotifications, [tab]: true },
    })),

  resetPipeline: () => set({ ...initialState }),
}))
