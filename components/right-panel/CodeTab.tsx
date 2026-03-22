'use client'

import { useCallback, useState } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { usePipelineStore } from '@/store/pipelineStore'

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.default),
  { ssr: false, loading: () => <div className="flex-1 bg-[#1e1e1e] animate-pulse" /> }
)

const DiffEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.DiffEditor),
  { ssr: false, loading: () => <div className="flex-1 bg-[#1e1e1e] animate-pulse" /> }
)

export default function CodeTab() {
  const submittedCode = usePipelineStore((s) => s.submittedCode)
  const patchedCode = usePipelineStore((s) => s.patchedCode)
  const finalCode = usePipelineStore((s) => s.finalCode)
  const status = usePipelineStore((s) => s.status)
  const [copied, setCopied] = useState(false)

  const displayPatched = finalCode ?? patchedCode
  const showDiff = !!displayPatched

  const handleCopy = useCallback(() => {
    const code = finalCode ?? patchedCode
    if (!code) return
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [finalCode, patchedCode])

  const monacoOptions = {
    readOnly: true,
    minimap: { enabled: false },
    fontSize: 12,
    lineNumbers: 'on' as const,
    scrollBeyondLastLine: false,
    padding: { top: 12, bottom: 12 },
    renderLineHighlight: 'none' as const,
  }

  return (
    <div className="h-full flex flex-col relative" style={{ backgroundColor: '#0d1117' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-1.5 shrink-0"
        style={{ borderBottom: '1px solid var(--war-border)' }}
      >
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/25">
          {showDiff ? 'Original → Patched' : 'Submitted Code'}
        </span>
        {(status === 'fixed' || status === 'escalated') && displayPatched && (
          <Button
            size="xs"
            variant="outline"
            onClick={handleCopy}
            className="text-[10px] h-6 border-white/10 hover:bg-white/10 text-white/50"
          >
            {copied ? '✓ Copied' : 'Copy'}
          </Button>
        )}
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        {showDiff ? (
          <DiffEditor
            height="100%"
            original={submittedCode}
            modified={displayPatched}
            language="python"
            theme="vs-dark"
            options={{
              ...monacoOptions,
              renderSideBySide: true,
            }}
          />
        ) : (
          <MonacoEditor
            height="100%"
            value={submittedCode || '# Your code will appear here'}
            language="python"
            theme="vs-dark"
            options={monacoOptions}
          />
        )}
      </div>
    </div>
  )
}
