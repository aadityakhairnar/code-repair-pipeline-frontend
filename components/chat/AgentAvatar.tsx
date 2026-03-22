import type { AgentConfig } from '@/lib/agents'

interface Props {
  agent: AgentConfig
  size?: 'sm' | 'md'
}

export default function AgentAvatar({ agent, size = 'md' }: Props) {
  const dim = size === 'sm' ? 28 : 36
  return (
    <div
      style={{
        width: dim,
        height: dim,
        minWidth: dim,
        backgroundColor: agent.color + '22',
        border: `1.5px solid ${agent.color}`,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: agent.color,
        fontSize: size === 'sm' ? 10 : 12,
        fontWeight: 700,
        letterSpacing: '0.04em',
      }}
    >
      {agent.initials}
    </div>
  )
}
