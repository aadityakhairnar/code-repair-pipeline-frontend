'use client'

import { usePipelineStore } from '@/store/pipelineStore'
import { AGENTS } from '@/lib/agents'
import AgentStatusRow from './AgentStatusRow'

const AGENT_ORDER = ['Arjun', 'Priya', 'Rohan', 'Sneha', 'Vikram'] as const

export default function AgentRoster() {
  const activeAgent = usePipelineStore((s) => s.activeAgent)

  return (
    <div>
      <p className="text-[10px] font-mono uppercase tracking-widest text-white/25 mb-2">
        Agents
      </p>
      <div className="space-y-0.5">
        {AGENT_ORDER.map((name) => (
          <AgentStatusRow
            key={name}
            agent={AGENTS[name]}
            isActive={activeAgent === name}
          />
        ))}
      </div>
    </div>
  )
}
