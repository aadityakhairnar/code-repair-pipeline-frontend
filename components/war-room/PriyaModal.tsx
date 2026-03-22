'use client'

import { useState } from 'react'
import { usePipelineStore } from '@/store/pipelineStore'
import { usePipeline } from '@/hooks/usePipeline'
import { AGENTS } from '@/lib/agents'

export default function PriyaModal() {
  const fixStrategies = usePipelineStore((s) => s.fixStrategies)
  const status        = usePipelineStore((s) => s.status)
  const [open, setOpen]   = useState(false)
  const [voted, setVoted] = useState<number | null>(null)
  const { sendHint } = usePipeline()

  const priya = AGENTS['Priya']

  if (!fixStrategies || fixStrategies.length === 0 || status !== 'running') return null

  async function handleVote(id: number, approach: string) {
    setVoted(id)
    await sendHint(`Use strategy ${id}: ${approach}`)
    setTimeout(() => setOpen(false), 800)
  }

  return (
    <>
      {/* ── Pill trigger ── */}
      <button
        onClick={() => setOpen(true)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 12px', borderRadius: 20,
          backgroundColor: priya.color + '15',
          color: priya.color,
          border: `1px solid ${priya.color}40`,
          fontSize: 11, fontWeight: 600, cursor: 'pointer',
          whiteSpace: 'nowrap', transition: 'background-color 0.15s',
          flexShrink: 0,
        }}
      >
        <span style={{
          width: 16, height: 16, borderRadius: '50%',
          backgroundColor: priya.color,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 8, fontWeight: 800, flexShrink: 0,
        }}>
          PR
        </span>
        Priya: {fixStrategies.length} strateg{fixStrategies.length === 1 ? 'y' : 'ies'}
        {voted !== null ? ' ✓' : ' →'}
      </button>

      {/* ── Modal overlay ── */}
      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            backgroundColor: 'rgba(26,31,54,0.25)',
            backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: 16,
              padding: '28px 28px 24px',
              width: 540, maxWidth: '92vw',
              maxHeight: '80vh', overflow: 'auto',
              border: '1px solid #E5E1DC',
              boxShadow: '0 24px 64px rgba(0,0,0,0.14)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  backgroundColor: priya.color + '20',
                  border: `2px solid ${priya.color}50`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: priya.color, fontSize: 11, fontWeight: 800,
                }}>
                  PR
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 16, color: '#1A1F36', margin: 0 }}>
                    Priya&apos;s Fix Strategies
                  </h3>
                  <p style={{ fontSize: 12, color: '#6B7280', margin: '2px 0 0' }}>
                    Select a strategy to guide Arjun&apos;s next decision
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{
                  width: 28, height: 28, borderRadius: '50%',
                  backgroundColor: '#F7F5F2', border: '1px solid #E5E1DC',
                  cursor: 'pointer', fontSize: 14, color: '#6B7280',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            {/* Strategies */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {fixStrategies.map((strategy) => {
                const isVoted = voted === strategy.id
                return (
                  <button
                    key={strategy.id}
                    onClick={() => handleVote(strategy.id, strategy.approach)}
                    disabled={voted !== null}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 14,
                      padding: '14px 16px', borderRadius: 12, textAlign: 'left',
                      border: `1.5px solid ${isVoted ? '#E85D26' : '#E5E1DC'}`,
                      backgroundColor: isVoted ? '#FFF0EB' : '#F7F5F2',
                      cursor: voted !== null ? (isVoted ? 'default' : 'not-allowed') : 'pointer',
                      width: '100%',
                      transition: 'border-color 0.15s, background-color 0.15s',
                      opacity: voted !== null && !isVoted ? 0.5 : 1,
                    }}
                  >
                    {/* Priority badge */}
                    <div style={{
                      width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                      backgroundColor: isVoted ? '#E85D26' : '#E5E1DC',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isVoted ? '#fff' : '#6B7280',
                      fontSize: 11, fontWeight: 700,
                    }}>
                      {strategy.priority}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#1A1F36', margin: 0 }}>
                        {strategy.approach}
                      </p>
                      <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0', lineHeight: 1.5 }}>
                        {strategy.rationale}
                      </p>
                    </div>

                    {isVoted && (
                      <span style={{ color: '#E85D26', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>✓</span>
                    )}
                  </button>
                )
              })}
            </div>

            {voted !== null && (
              <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#10b981', fontWeight: 600 }}>
                ✓ Hint sent to Arjun — closing...
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}
