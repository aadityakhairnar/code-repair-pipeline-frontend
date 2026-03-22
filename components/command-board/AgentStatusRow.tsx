'use client'

import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import type { AgentConfig } from '@/lib/agents'
import AgentAvatar from '@/components/chat/AgentAvatar'

interface Props {
  agent: AgentConfig
  isActive: boolean
}

export default function AgentStatusRow({ agent, isActive }: Props) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <AgentAvatar agent={agent} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white/80 truncate">{agent.name}</p>
        <Badge
          variant="secondary"
          className="text-[9px] h-3.5 px-1 mt-0.5 bg-white/5 text-white/30 border-0"
        >
          {agent.role}
        </Badge>
      </div>
      {/* Status dot */}
      {isActive ? (
        <motion.div
          style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--war-cyan)', flexShrink: 0 }}
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />
      ) : (
        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#374151', flexShrink: 0 }} />
      )}
    </div>
  )
}
