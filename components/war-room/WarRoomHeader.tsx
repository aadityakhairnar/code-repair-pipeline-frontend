'use client'

import { usePipelineStore } from '@/store/pipelineStore'
import { AGENTS } from '@/lib/agents'

const AGENT_ORDER = ['Arjun', 'Priya', 'Rohan', 'Sneha', 'Vikram'] as const

export default function WarRoomHeader() {
  const resetPipeline = usePipelineStore((s) => s.resetPipeline)
  const runId         = usePipelineStore((s) => s.runId)

  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 52, paddingLeft: 20, paddingRight: 16, flexShrink: 0,
        backgroundColor: 'var(--war-surface)',
        borderBottom: '1px solid var(--war-border)',
      }}
    >
      {/* Left: Logo + Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 6, backgroundColor: '#E85D26',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C9.5 5.5 7 8.5 7 13a5 5 0 0010 0c0-4.5-2.5-7.5-5-11z" />
          </svg>
        </div>
        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--war-text)', whiteSpace: 'nowrap' }}>
          Autonomous Self-Healing Pipeline
        </span>
        {process.env.NEXT_PUBLIC_USE_MOCK === 'true' && (
          <span style={{
            padding: '2px 6px', borderRadius: 4, fontSize: 9,
            fontWeight: 700, letterSpacing: '0.1em',
            backgroundColor: 'rgba(124,58,237,0.08)', color: '#7C3AED',
            border: '1px solid rgba(124,58,237,0.2)',
          }}>
            MOCK
          </span>
        )}
      </div>

      {/* Center: Tabs */}
      <div style={{ display: 'flex', alignItems: 'stretch', height: '100%' }}>
        {(['Dashboard', 'Active Session', 'History'] as const).map((tab) => {
          const isActive = tab === 'Active Session'
          return (
            <button
              key={tab}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '2px solid #E85D26' : '2px solid transparent',
                cursor: 'pointer',
                padding: '0 16px',
                height: '100%',
                fontSize: 13,
                color: isActive ? 'var(--war-text)' : 'var(--war-text-4)',
                fontWeight: isActive ? 600 : 400,
                transition: 'color 0.15s',
              }}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Right: stacked avatars + run id + New Session */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Stacked mini avatars */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {AGENT_ORDER.map((name, i) => {
            const agent = AGENTS[name]
            return (
              <div
                key={name}
                title={`${name} — ${agent.role}`}
                style={{
                  width: 26, height: 26, borderRadius: '50%',
                  backgroundColor: agent.color + '20',
                  border: '2px solid var(--war-surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: agent.color, fontSize: 8, fontWeight: 700,
                  marginLeft: i > 0 ? -7 : 0,
                  zIndex: AGENT_ORDER.length - i,
                  position: 'relative',
                }}
              >
                {agent.initials}
              </div>
            )
          })}
        </div>

        {runId && (
          <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--war-text-4)' }}>
            #{runId.slice(-8)}
          </span>
        )}

        <button
          onClick={() => resetPipeline()}
          style={{
            padding: '6px 16px', borderRadius: 8,
            backgroundColor: '#E85D26', color: '#fff',
            fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          New Session
        </button>
      </div>
    </div>
  )
}
