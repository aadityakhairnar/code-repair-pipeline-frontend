"use client"

import { usePipelineStore } from '@/store/pipelineStore'
import { MOCK_EVENTS } from '@/lib/mockEvents'
import type {
  SSEEvent,
  AgentDataEvent,
  PriyaPayload,
  RohanPayload,
  SnehaPayload,
  VikramPayload,
} from '@/lib/types'

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true'

export function usePipeline() {
  const store = usePipelineStore()

  async function startRun(code: string, errorMsg: string, expected: string) {
    store.setStatus('connecting')
    store.setSubmittedCode(code)
    store.setSubmittedMeta(errorMsg, expected)

    if (IS_MOCK) {
      await runMock()
      return
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/repair`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code,
            max_iterations: 5,
            error_message: errorMsg || null,
            expected_behavior: expected || null,
          }),
        }
      )

      if (!response.ok || !response.body) {
        store.addSystemMessage(`Connection failed: ${response.status} ${response.statusText}`)
        store.setStatus('error')
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data: ')) continue

          const raw = trimmed.slice(6).trim()
          if (!raw) continue

          let event: SSEEvent
          try {
            event = JSON.parse(raw) as SSEEvent
          } catch {
            continue
          }

          handleEvent(event)

          if (
            event.type === 'pipeline_complete' ||
            event.type === 'pipeline_escalated' ||
            event.type === 'pipeline_error'
          ) {
            reader.cancel()
            return
          }
        }
      }
    } catch (err) {
      store.addSystemMessage(
        `Stream error: ${err instanceof Error ? err.message : String(err)}`
      )
      store.setStatus('error')
    }
  }

  function handleEvent(event: SSEEvent) {
    switch (event.type) {
      case 'run_started':
        store.setRunId(event.run_id)
        store.setStatus('running')
        break

      case 'iteration_start':
        store.setIteration(event.iteration, event.max_iterations)
        store.addTerminalLine({
          type: 'separator',
          content: `Iteration ${event.iteration}`,
          iteration: event.iteration,
        })
        break

      case 'agent_chat':
        store.setActiveAgent(event.agent)
        store.addMessage({
          type: 'agent',
          agent: event.agent,
          message: event.message,
          iteration: event.iteration,
          timestamp: event.timestamp,
        })
        break

      case 'agent_data':
        handleAgentData(event)
        break

      case 'tool_call':
        store.addTerminalLine({
          type: 'info',
          content: `⟳ ${event.agent} executing sandbox...`,
          iteration: event.iteration,
        })
        store.setTabNotification('terminal')
        break

      case 'tool_result': {
        const result = event.result
        // Label with the agent who ran the sandbox (any agent can now invoke it)
        const agentLabel = `[${event.agent}] `
        if (result.stdout) {
          store.addTerminalLine({
            type: 'stdout',
            content: agentLabel + result.stdout,
            iteration: event.iteration,
          })
          store.setTabNotification('terminal')
        }
        if (result.stderr) {
          store.addTerminalLine({
            type: 'stderr',
            content: agentLabel + result.stderr,
            iteration: event.iteration,
          })
          store.setTabNotification('terminal')
        }
        break
      }

      case 'test_result':
        store.setLatestTestResult({
          passed: event.passed,
          stdout: event.stdout,
          stderr: event.stderr,
          exit_code: event.exit_code,
          iteration: event.iteration,
        })
        break

      case 'routing_decision':
        store.setRoutingDecision({
          decision: event.decision,
          reason: event.reason,
          iteration: event.iteration,
        })
        store.setActiveAgent('Arjun')
        break

      case 'hint_acknowledged':
        store.addMessage({
          type: 'agent',
          agent: 'Arjun',
          message: event.message,
          iteration: event.iteration,
          timestamp: event.timestamp,
        })
        break

      case 'pipeline_complete':
        store.setFinalCode(event.final_code)
        store.addMessage({
          type: 'agent',
          agent: 'Arjun',
          message: `Pipeline complete after ${event.total_iterations} iteration${event.total_iterations !== 1 ? 's' : ''}. Code is fixed.`,
          iteration: event.total_iterations,
          timestamp: event.timestamp,
        })
        store.setStatus('fixed')
        break

      case 'pipeline_escalated':
        store.setAttemptHistory(event.attempt_history)
        store.setPatchedCode(event.best_code)
        store.setStatus('escalated')
        break

      case 'pipeline_error':
        store.addSystemMessage(`Pipeline error: ${event.error}`)
        store.setStatus('error')
        break

      default:
        // Silently ignore unknown event types
        break
    }
  }

  function handleAgentData(event: AgentDataEvent) {
    switch (event.agent) {
      case 'Priya': {
        const payload = event.payload as PriyaPayload
        store.setFixStrategies(payload.fix_strategies)
        break
      }
      case 'Rohan': {
        const payload = event.payload as RohanPayload
        store.setPatchedCode(payload.patched_code)
        store.setTabNotification('code')
        // Smoke test results — null means Rohan didn't run the sandbox (normal)
        if (payload.smoke_passed !== null && payload.smoke_passed !== undefined) {
          const smokeLabel = payload.smoke_passed ? '✓ Rohan smoke pass' : '✗ Rohan smoke fail'
          store.addTerminalLine({ type: 'info', content: smokeLabel, iteration: event.iteration })
          if (payload.smoke_stdout) {
            store.addTerminalLine({ type: 'stdout', content: '[Rohan] ' + payload.smoke_stdout, iteration: event.iteration })
          }
          if (payload.smoke_stderr) {
            store.addTerminalLine({ type: 'stderr', content: '[Rohan] ' + payload.smoke_stderr, iteration: event.iteration })
          }
          store.setTabNotification('terminal')
        }
        break
      }
      case 'Sneha': {
        const payload = event.payload as SnehaPayload
        if (payload.qa_notes) {
          store.addTerminalLine({
            type: 'info',
            content: `QA: ${payload.qa_notes}`,
            iteration: event.iteration,
          })
          store.setTabNotification('terminal')
        }
        break
      }
      case 'Vikram': {
        const payload = event.payload as VikramPayload
        store.setVikramVerdict(payload)
        break
      }
      default:
        break
    }
  }

  async function runMock() {
    for (const { delay, event } of MOCK_EVENTS) {
      await new Promise((res) => setTimeout(res, delay))

      // Stop if the user navigated away / reset the pipeline
      const currentStatus = usePipelineStore.getState().status
      if (currentStatus === 'idle') return

      handleEvent(event)

      if (
        event.type === 'pipeline_complete' ||
        event.type === 'pipeline_escalated' ||
        event.type === 'pipeline_error'
      ) {
        return
      }
    }
  }

  async function sendHint(message: string) {
    if (IS_MOCK) {
      // In mock mode, echo the hint back as an acknowledged message after a short delay
      setTimeout(() => {
        store.addMessage({
          type: 'agent',
          agent: 'Arjun',
          message: `Got it — "${message}". I'll factor that into my next routing decision.`,
          timestamp: new Date().toISOString(),
        })
      }, 800)
      return
    }

    const runId = usePipelineStore.getState().runId
    if (!runId) return

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run_id: runId, message }),
      })
    } catch {
      // Silently handle errors
    }
  }

  return {
    startRun,
    sendHint,
    isConnecting: store.status === 'connecting',
    isMock: IS_MOCK,
  }
}
