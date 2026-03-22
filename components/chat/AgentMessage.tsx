'use client'

import { format } from 'date-fns'
import { AGENTS } from '@/lib/agents'
import type { ChatMessage } from '@/lib/types'
import AgentAvatar from './AgentAvatar'
import StreamingText from './StreamingText'

interface Props {
  msg: ChatMessage
}

export default function AgentMessage({ msg }: Props) {
  if (!msg.agent) return null
  const agent = AGENTS[msg.agent]
  if (!agent) return null

  const time = (() => {
    try { return format(new Date(msg.timestamp), 'HH:mm') } catch { return '' }
  })()

  return (
    <div
      className="flex gap-3 px-3 py-2.5 rounded-lg transition-colors"
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.025)')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <AgentAvatar agent={agent} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-sm font-semibold" style={{ color: agent.color }}>
            {agent.name}
          </span>
          <span style={{
            fontSize: 10, padding: '1px 6px', borderRadius: 4,
            backgroundColor: agent.color + '12',
            border: `1px solid ${agent.color}28`,
            color: agent.color, fontWeight: 500,
          }}>
            {agent.role}
          </span>
          {time && (
            <span className="text-[11px] ml-auto" style={{ color: 'var(--war-text-4)' }}>
              {time}
            </span>
          )}
        </div>
        <StreamingText
          text={msg.message}
          className="text-sm leading-relaxed"
          style={{ color: 'var(--war-text-2)' }}
        />
      </div>
    </div>
  )
}
