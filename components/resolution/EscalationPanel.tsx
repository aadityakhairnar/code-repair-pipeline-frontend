'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion'
import { usePipelineStore } from '@/store/pipelineStore'

export default function EscalationPanel() {
  const status = usePipelineStore((s) => s.status)
  const attemptHistory = usePipelineStore((s) => s.attemptHistory)
  const patchedCode = usePipelineStore((s) => s.patchedCode)
  const resetPipeline = usePipelineStore((s) => s.resetPipeline)
  const setSubmittedCode = usePipelineStore((s) => s.setSubmittedCode)

  function handleTryAgain() {
    if (patchedCode) setSubmittedCode(patchedCode)
    resetPipeline()
    if (patchedCode) setSubmittedCode(patchedCode)
  }

  return (
    <AnimatePresence>
      {status === 'escalated' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-50 px-4 py-3 flex items-center justify-between"
          style={{
            backgroundColor: 'rgba(239,68,68,0.1)',
            borderBottom: '1px solid rgba(239,68,68,0.3)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-red-400 text-lg">⚠</span>
            <div>
              <p className="text-sm font-semibold text-red-400">Pipeline Escalated</p>
              <p className="text-xs" style={{ color: 'var(--war-text-3)' }}>
                Maximum iterations reached. Showing best attempt ({attemptHistory.length} tried).
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleTryAgain}
            className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs shrink-0"
          >
            Try Again with Hint
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function AttemptHistoryAccordion() {
  const attemptHistory = usePipelineStore((s) => s.attemptHistory)
  if (attemptHistory.length === 0) return null

  return (
    <div className="px-3 py-2">
      <p className="text-[10px] font-mono uppercase tracking-widest text-white/25 mb-2">
        Attempt History
      </p>
      <Accordion multiple className="border-[var(--war-border)] bg-[var(--war-surface)]">
        {attemptHistory.map((attempt) => (
          <AccordionItem key={attempt.iteration} value={`iteration-${attempt.iteration}`}>
            <AccordionTrigger className="text-xs px-3 py-2.5 hover:no-underline">
              <span>Iteration {attempt.iteration}</span>
              <span className="text-white/35 font-normal ml-2 truncate max-w-[180px]">
                — {attempt.strategy.approach}
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3">
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  {attempt.test_result.passed ? (
                    <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]">PASS</Badge>
                  ) : (
                    <Badge className="bg-red-500/15 text-red-400 border-red-500/30 text-[10px]">FAIL</Badge>
                  )}
                  <span className="text-white/40">exit {attempt.test_result.exit_code}</span>
                </div>
                <p className="text-white/35 leading-relaxed">{attempt.review.notes}</p>
                <p className="text-white/25">
                  Quality score: <span style={{ color: 'var(--war-cyan)' }}>{attempt.review.quality_score}/10</span>
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
