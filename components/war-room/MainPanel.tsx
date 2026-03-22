'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePipelineStore } from '@/store/pipelineStore'
import IterationSeparator from '@/components/chat/IterationSeparator'
import PriyaModal from './PriyaModal'

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.default),
  { ssr: false, loading: () => <div style={{ flex: 1, backgroundColor: '#F7F5F2' }} /> }
)

const DiffEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.DiffEditor),
  { ssr: false, loading: () => <div style={{ flex: 1, backgroundColor: '#F7F5F2' }} /> }
)

const EDITOR_OPTIONS = {
  readOnly:             true,
  minimap:              { enabled: false },
  fontSize:             12,
  lineNumbers:          'on' as const,
  scrollBeyondLastLine: false,
  padding:              { top: 12, bottom: 12 },
  renderLineHighlight:  'none' as const,
  fontFamily:           '"Geist Mono", "JetBrains Mono", monospace',
}

const MIN_CODE_PCT  = 28
const MAX_CODE_PCT  = 80
const INITIAL_SPLIT = 55

export default function MainPanel() {
  const submittedCode    = usePipelineStore((s) => s.submittedCode)
  const patchedCode      = usePipelineStore((s) => s.patchedCode)
  const finalCode        = usePipelineStore((s) => s.finalCode)
  const terminalLines    = usePipelineStore((s) => s.terminalLines)
  const latestTestResult = usePipelineStore((s) => s.latestTestResult)
  const status           = usePipelineStore((s) => s.status)

  const [splitPct, setSplitPct]   = useState(INITIAL_SPLIT)
  const containerRef               = useRef<HTMLDivElement>(null)
  const isDragging                 = useRef(false)
  const terminalBottomRef          = useRef<HTMLDivElement>(null)

  const displayPatch = finalCode ?? patchedCode
  const showDiff     = !!displayPatch

  // Auto-scroll terminal
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalLines.length])

  // Drag-to-resize
  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pct  = ((e.clientY - rect.top) / rect.height) * 100
    setSplitPct(Math.max(MIN_CODE_PCT, Math.min(MAX_CODE_PCT, pct)))
  }, [])

  const onMouseUp = useCallback(() => {
    isDragging.current = false
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    document.body.style.userSelect = ''
    document.body.style.cursor     = ''
  }, [onMouseMove])

  function startDrag(e: React.MouseEvent) {
    e.preventDefault()
    isDragging.current = true
    document.body.style.userSelect = 'none'
    document.body.style.cursor     = 'ns-resize'
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  function handleCopy() {
    const code = finalCode ?? patchedCode
    if (code) navigator.clipboard.writeText(code)
  }

  return (
    <div
      ref={containerRef}
      style={{
        height: '100%', display: 'flex', flexDirection: 'column',
        backgroundColor: 'var(--war-bg)', overflow: 'hidden',
      }}
    >
      {/* ── Code diff section ── */}
      <div style={{
        height: `${splitPct}%`, minHeight: 0,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 16px', flexShrink: 0,
          backgroundColor: 'var(--war-surface)',
          borderBottom: '1px solid var(--war-border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 11, fontFamily: 'monospace' }}>
            <span style={{ color: 'var(--war-text-3)', fontWeight: 500 }}>Original Code</span>
            {showDiff && (
              <>
                <span style={{ color: 'var(--war-border)' }}>|</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>Fixed Code (Healed)</span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--war-text-4)' }}>
              submission_draft.py
            </span>
            {(status === 'fixed' || status === 'escalated') && displayPatch && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopy}
                style={{ fontSize: 10, height: 24, borderColor: 'var(--war-border)', color: 'var(--war-text-3)' }}
              >
                Copy Fix
              </Button>
            )}
          </div>
        </div>

        {/* Monaco */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          {showDiff ? (
            <DiffEditor
              height="100%"
              original={submittedCode}
              modified={displayPatch}
              language="python"
              theme="vs"
              options={{ ...EDITOR_OPTIONS, renderSideBySide: true }}
            />
          ) : (
            <MonacoEditor
              height="100%"
              value={submittedCode || '# Your code will appear here after submission...'}
              language="python"
              theme="vs"
              options={EDITOR_OPTIONS}
            />
          )}
        </div>
      </div>

      {/* ── Drag handle ── */}
      <div
        onMouseDown={startDrag}
        style={{
          height: 6, flexShrink: 0, cursor: 'ns-resize',
          backgroundColor: 'var(--war-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background-color 0.15s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E85D2640')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--war-border)')}
      >
        {/* grip dots */}
        <div style={{ display: 'flex', gap: 3 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 3, height: 3, borderRadius: '50%', backgroundColor: '#C0B8B0' }} />
          ))}
        </div>
      </div>

      {/* ── Terminal section ── */}
      <div style={{
        flex: 1, minHeight: 0,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Terminal header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 16px', flexShrink: 0,
          backgroundColor: 'var(--war-surface)',
          borderBottom: '1px solid var(--war-border)',
        }}>
          <span style={{
            fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.12em',
            textTransform: 'uppercase', color: 'var(--war-text-4)',
          }}>
            Test Output
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Priya strategy pill */}
            <PriyaModal />

            {latestTestResult && (
              latestTestResult.passed ? (
                <Badge style={{
                  backgroundColor: 'rgba(16,185,129,0.1)', color: '#059669',
                  border: '1px solid rgba(16,185,129,0.25)', fontSize: 10, height: 20,
                }}>
                  PASSED
                </Badge>
              ) : (
                <Badge style={{
                  backgroundColor: 'rgba(239,68,68,0.08)', color: '#DC2626',
                  border: '1px solid rgba(239,68,68,0.2)', fontSize: 10, height: 20,
                }}>
                  FAILED — exit {latestTestResult.exit_code}
                </Badge>
              )
            )}
          </div>
        </div>

        {/* Scrollable terminal output */}
        <div style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden',
          backgroundColor: '#FAFAF8',
          padding: '10px 14px',
          fontFamily: '"Geist Mono", "JetBrains Mono", monospace',
          fontSize: 12,
        }}>
          {terminalLines.length === 0 ? (
            <p style={{ color: '#C0B8B0', fontStyle: 'italic', textAlign: 'center', padding: '16px 0' }}>
              No output yet...
            </p>
          ) : (
            terminalLines.map((line) => {
              if (line.type === 'separator') {
                return (
                  <div key={line.id} style={{ padding: '4px 0' }}>
                    <IterationSeparator iteration={line.iteration ?? 0} />
                  </div>
                )
              }
              if (line.type === 'info') {
                return (
                  <p key={line.id} style={{ color: '#E85D26', fontStyle: 'italic', margin: '1px 0', lineHeight: 1.6 }}>
                    {line.content}
                  </p>
                )
              }
              if (line.type === 'stderr') {
                return (
                  <p key={line.id} style={{ color: '#DC2626', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '1px 0', lineHeight: 1.6 }}>
                    {line.content}
                  </p>
                )
              }
              return (
                <p key={line.id} style={{ color: '#374151', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '1px 0', lineHeight: 1.6 }}>
                  {line.content}
                </p>
              )
            })
          )}
          <div ref={terminalBottomRef} />
        </div>
      </div>
    </div>
  )
}
