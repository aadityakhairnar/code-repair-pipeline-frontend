'use client'

import { usePipelineStore } from '@/store/pipelineStore'
import { AGENTS } from '@/lib/agents'
import ChatFeed from './ChatFeed'
import HintInput from './HintInput'

const AGENT_ORDER = ['Arjun', 'Priya', 'Rohan', 'Sneha', 'Vikram'] as const

export default function TeamChat() {
  const status      = usePipelineStore((s) => s.status)
  const activeAgent = usePipelineStore((s) => s.activeAgent)

  return (
    <div className="flex flex-col h-full">

      {/* ── Team avatar row ── */}
      <div style={{ padding: '12px 16px 12px', borderBottom: '1px solid var(--war-border)', flexShrink: 0 }}>
        <p style={{
          fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.12em',
          textTransform: 'uppercase', color: 'var(--war-text-4)', marginBottom: 10,
        }}>
          TEAM
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {AGENT_ORDER.map((name) => {
            const agent    = AGENTS[name]
            const isActive = activeAgent === name
            return (
              <div key={name} style={{ position: 'relative' }} title={`${name} — ${agent.role}`}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  backgroundColor: agent.color + '20',
                  border: `2px solid ${isActive ? agent.color : 'var(--war-border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: agent.color, fontSize: 10, fontWeight: 700,
                  transition: 'border-color 0.2s',
                  boxShadow: isActive ? `0 0 10px ${agent.color}40` : 'none',
                }}>
                  {agent.initials}
                </div>
                {isActive && (
                  <span style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 10, height: 10, borderRadius: '50%',
                    backgroundColor: 'var(--war-cyan)',
                    border: '2px solid var(--war-surface)',
                  }} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Live Chat header ── */}
      <div style={{
        padding: '9px 16px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
        borderBottom: '1px solid var(--war-border)',
      }}>
        <span style={{
          fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.12em',
          textTransform: 'uppercase', color: 'var(--war-text-4)',
        }}>
          LIVE CHAT
        </span>
        {status === 'running' && (
          <span style={{
            marginLeft: 'auto', padding: '2px 8px', borderRadius: 4,
            backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981',
            border: '1px solid rgba(16,185,129,0.3)',
            fontSize: 10, fontWeight: 600, letterSpacing: '0.05em',
          }}>
            SESSION ACTIVE
          </span>
        )}
        {(status === 'fixed') && (
          <span style={{
            marginLeft: 'auto', padding: '2px 8px', borderRadius: 4,
            backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981',
            border: '1px solid rgba(16,185,129,0.3)',
            fontSize: 10, fontWeight: 600, letterSpacing: '0.05em',
          }}>
            RESOLVED
          </span>
        )}
        {status === 'escalated' && (
          <span style={{
            marginLeft: 'auto', padding: '2px 8px', borderRadius: 4,
            backgroundColor: 'rgba(239,68,68,0.12)', color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.3)',
            fontSize: 10, fontWeight: 600, letterSpacing: '0.05em',
          }}>
            ESCALATED
          </span>
        )}
      </div>

      {/* ── Chat feed ── */}
      <div className="flex-1 overflow-hidden">
        <ChatFeed />
      </div>

      {/* ── Hint input (while running) ── */}
      {status === 'running' && <HintInput />}
    </div>
  )
}
