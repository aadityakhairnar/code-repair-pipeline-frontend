'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { usePipeline } from '@/hooks/usePipeline'
import { AGENTS } from '@/lib/agents'
import { MOCK_SUBMITTED_CODE, MOCK_ERROR_MSG, MOCK_EXPECTED } from '@/lib/mockEvents'

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div style={{ height: 220, backgroundColor: '#F7F5F2', borderRadius: 8 }} />
    ),
  }
)

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true'

const DEFAULT_CODE = IS_MOCK
  ? MOCK_SUBMITTED_CODE
  : `def process_data(input):\n    # Paste your buggy code snippet here...\n    result = input.map(x => x * 2)\n    return result`
const DEFAULT_ERROR   = IS_MOCK ? MOCK_ERROR_MSG : ''
const DEFAULT_EXPECTED = IS_MOCK ? MOCK_EXPECTED : ''

const TEAM = [
  { key: 'Arjun',  role: 'SYSTEMS ARCHITECT'  },
  { key: 'Priya',  role: 'BACKEND SPECIALIST'  },
  { key: 'Rohan',  role: 'SECURITY AUDITOR'    },
  { key: 'Sneha',  role: 'CI/CD EXPERT'        },
  { key: 'Vikram', role: 'AI INTEGRATION'      },
] as const

const EDITOR_OPTIONS = {
  minimap:              { enabled: false },
  fontSize:             13,
  lineNumbers:          'off' as const,
  scrollBeyondLastLine: false,
  padding:              { top: 14, bottom: 14 },
  wordWrap:             'on' as const,
  renderLineHighlight:  'none' as const,
  folding:              false,
  overviewRulerLanes:   0,
  hideCursorInOverviewRuler: true,
  scrollbar:            { vertical: 'auto' as const, horizontal: 'hidden' as const },
  overviewRulerBorder:  false,
  fontFamily:           '"Geist Mono", "JetBrains Mono", monospace',
  glyphMargin:          false,
  lineDecorationsWidth: 0,
  lineNumbersMinChars:  0,
}

export default function SubmissionView() {
  const [code, setCode]      = useState(DEFAULT_CODE)
  const [errorMsg, setError] = useState(DEFAULT_ERROR)
  const [expected, setHints] = useState(DEFAULT_EXPECTED)
  const { startRun, isConnecting } = usePipeline()

  function handleRun() {
    if (!code.trim() || isConnecting) return
    startRun(code, errorMsg, expected)
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#EDEAE5' }}>

      {/* ── Navbar ── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 40px', maxWidth: 1200, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8, backgroundColor: '#E85D26',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C9.5 5.5 7 8.5 7 13a5 5 0 0010 0c0-4.5-2.5-7.5-5-11z" />
            </svg>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#1A1F36', letterSpacing: '-0.01em' }}>
            AutoHeal
          </span>
        </div>

        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: '#4A5568' }}>
          {['Product', 'How it Works', 'Team', 'Pricing'].map((l) => (
            <a key={l} href="#" style={{ textDecoration: 'none', color: 'inherit' }}>{l}</a>
          ))}
        </div>

        <button
          onClick={handleRun}
          style={{
            padding: '10px 22px', borderRadius: 50,
            backgroundColor: '#E85D26', color: '#fff',
            fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer',
          }}
        >
          Get Started
        </button>
      </nav>

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', padding: '44px 24px 40px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 16px', borderRadius: 50,
          backgroundColor: '#FFF0EB', color: '#E85D26',
          border: '1px solid #FDDDD0',
          fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
          marginBottom: 32,
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#E85D26', display: 'inline-block' }} />
          NOW IN PRIVATE BETA
        </div>

        <h1 style={{
          fontSize: 'clamp(42px, 6vw, 64px)', fontWeight: 900,
          lineHeight: 1.1, color: '#1A1F36',
          margin: '0 0 20px', letterSpacing: '-0.02em',
        }}>
          Autonomous{' '}
          <em style={{ color: '#E85D26', fontStyle: 'italic' }}>Self-Healing</em>
          <br />Code Pipeline
        </h1>

        <p style={{ fontSize: 17, color: '#6B7280', maxWidth: 520, margin: '0 auto', lineHeight: 1.65 }}>
          AI-driven code healing with expert human oversight. We diagnose and
          fix your broken builds in real-time, letting your team focus on building.
        </p>
      </div>

      {/* ── macOS Code Window ── */}
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{
          backgroundColor: '#fff', borderRadius: 20,
          boxShadow: '0 24px 64px rgba(0,0,0,0.11)',
          border: '1px solid #E8E4DF', overflow: 'hidden',
        }}>

          {/* Traffic-light title bar */}
          <div style={{
            display: 'flex', alignItems: 'center',
            padding: '14px 20px', borderBottom: '1px solid #F0ECE8',
          }}>
            <div style={{ display: 'flex', gap: 7 }}>
              <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FF5F57' }} />
              <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FEBC2E' }} />
              <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#28C840' }} />
            </div>
            <span style={{ flex: 1, textAlign: 'center', fontSize: 13, color: '#A0AEC0' }}>
              submission_draft.py — Local
            </span>
          </div>

          {/* Form body */}
          <div style={{ padding: 28 }}>

            {IS_MOCK && (
              <div style={{
                marginBottom: 20, padding: '8px 14px', borderRadius: 10,
                backgroundColor: '#F5F0FF', border: '1px solid #E9D8FF',
                color: '#7C3AED', fontSize: 12,
              }}>
                <strong>MOCK MODE</strong> — Pre-filled with a realistic demo scenario.
              </div>
            )}

            {/* The Incorrect Code */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ color: '#E85D26', fontWeight: 700, fontFamily: 'monospace', fontSize: 17 }}>
                  &lt;&gt;
                </span>
                <span style={{ fontWeight: 700, fontSize: 15, color: '#1A1F36' }}>
                  The Incorrect Code
                </span>
              </div>
              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #EDE9E4' }}>
                <MonacoEditor
                  height={220}
                  value={code}
                  language="python"
                  theme="vs"
                  onChange={(v) => setCode(v ?? '')}
                  options={EDITOR_OPTIONS}
                />
              </div>
            </div>

            {/* Error + Hints grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 16 }}>🐛</span>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#1A1F36' }}>The Error Message</span>
                </div>
                <textarea
                  value={errorMsg}
                  onChange={(e) => setError(e.target.value)}
                  placeholder="ReferenceError: input is not defined at process_data (line 3)..."
                  style={{
                    width: '100%', minHeight: 120, borderRadius: 10,
                    padding: '12px 14px', backgroundColor: '#F7F5F2',
                    border: '1px solid #EDE9E4', resize: 'vertical',
                    fontSize: 13, fontFamily: '"Geist Mono", monospace',
                    color: '#4B5563', outline: 'none', boxSizing: 'border-box',
                    lineHeight: 1.6,
                  }}
                  spellCheck={false}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 16 }}>💡</span>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#1A1F36' }}>
                    Hints/Context (Optional)
                  </span>
                </div>
                <textarea
                  value={expected}
                  onChange={(e) => setHints(e.target.value)}
                  placeholder="This is part of the legacy payment gateway processing logic. It should handle null values..."
                  style={{
                    width: '100%', minHeight: 120, borderRadius: 10,
                    padding: '12px 14px', backgroundColor: '#F7F5F2',
                    border: '1px solid #EDE9E4', resize: 'vertical',
                    fontSize: 13, color: '#4B5563', outline: 'none',
                    boxSizing: 'border-box', lineHeight: 1.6,
                  }}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* CTA */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <button
                onClick={handleRun}
                disabled={isConnecting || !code.trim()}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '14px 36px', borderRadius: 12,
                  backgroundColor: isConnecting ? '#F5A580' : '#E85D26',
                  color: '#fff', fontWeight: 600, fontSize: 16,
                  border: 'none',
                  cursor: !code.trim() || isConnecting ? 'not-allowed' : 'pointer',
                  opacity: !code.trim() ? 0.55 : 1,
                  transition: 'opacity 0.15s, background-color 0.15s',
                }}
              >
                <span style={{ fontSize: 18 }}>✦</span>
                {isConnecting ? 'Connecting to War Room...' : 'Start Healing My Code'}
              </button>
              <p style={{ fontSize: 12, color: '#A0AEC0', fontStyle: 'italic', textAlign: 'center' }}>
                Our AI agents will analyze the code, then a colleague will review and propose the fix.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Meet the Repair Squad ── */}
      <div style={{ borderTop: '1px solid #E5E1DC', padding: '64px 24px 80px', textAlign: 'center' }}>
        <h2 style={{
          fontSize: 32, fontWeight: 800, color: '#1A1F36',
          marginBottom: 12, letterSpacing: '-0.01em',
        }}>
          Meet the Repair Squad
        </h2>
        <p style={{ fontSize: 14, color: '#6B7280', maxWidth: 520, margin: '0 auto 48px' }}>
          Our senior engineering team working alongside the AI models to ensure production-grade fixes.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap' }}>
          {TEAM.map(({ key, role }) => {
            const agent = AGENTS[key]
            return (
              <div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  backgroundColor: agent.color + '22',
                  border: `3px solid ${agent.color}55`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: agent.color, fontSize: 22, fontWeight: 800,
                }}>
                  {agent.initials}
                </div>
                <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1F36', margin: 0 }}>{key}</p>
                <p style={{ fontSize: 11, color: '#A0AEC0', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
                  {role}
                </p>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
