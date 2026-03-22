'use client'

import { useEffect, useRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { usePipelineStore } from '@/store/pipelineStore'
import IterationSeparator from '@/components/chat/IterationSeparator'

export default function TerminalTab() {
  const terminalLines = usePipelineStore((s) => s.terminalLines)
  const latestTestResult = usePipelineStore((s) => s.latestTestResult)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalLines.length])

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#080d1a' }}>
      <ScrollArea className="flex-1">
        <div className="p-3 font-mono text-xs space-y-0.5">
          {terminalLines.length === 0 && (
            <p className="text-white/20 italic py-4 text-center">No output yet...</p>
          )}
          {terminalLines.map((line) => {
            if (line.type === 'separator') {
              return (
                <div key={line.id} className="py-1">
                  <IterationSeparator iteration={line.iteration ?? 0} />
                </div>
              )
            }
            if (line.type === 'info') {
              return (
                <p key={line.id} className="italic" style={{ color: 'var(--war-cyan-dim)' }}>
                  {line.content}
                </p>
              )
            }
            if (line.type === 'stderr') {
              return (
                <p key={line.id} className="text-red-400 whitespace-pre-wrap break-all">
                  {line.content}
                </p>
              )
            }
            return (
              <p key={line.id} className="text-white/75 whitespace-pre-wrap break-all">
                {line.content}
              </p>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Test result badge */}
      {latestTestResult && (
        <div
          className="px-3 py-2 flex items-center gap-2 shrink-0"
          style={{ borderTop: '1px solid var(--war-border)' }}
        >
          <span className="text-xs text-white/30 font-mono">Last run:</span>
          {latestTestResult.passed ? (
            <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              PASS
            </Badge>
          ) : (
            <Badge className="bg-red-500/15 text-red-400 border border-red-500/30">
              FAIL — exit {latestTestResult.exit_code}
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
