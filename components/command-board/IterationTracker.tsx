'use client'

import { motion } from 'framer-motion'
import { usePipelineStore } from '@/store/pipelineStore'

export default function IterationTracker() {
  const status = usePipelineStore((s) => s.status)
  const currentIteration = usePipelineStore((s) => s.currentIteration)
  const maxIterations = usePipelineStore((s) => s.maxIterations)
  const isRunning = status === 'running'

  const content = (
    <div className="text-center">
      <p className="text-[10px] font-mono uppercase tracking-widest text-white/25 mb-1">
        Iteration
      </p>
      <p className="text-2xl font-bold font-mono" style={{ color: 'var(--war-cyan)' }}>
        {currentIteration > 0 ? currentIteration : '—'}
        <span className="text-sm text-white/30 font-normal"> / {maxIterations}</span>
      </p>
    </div>
  )

  if (!isRunning) return <div className="py-2">{content}</div>

  return (
    <div className="py-2 relative flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-xl"
        style={{ border: '1px solid var(--war-cyan)', opacity: 0.2 }}
        animate={{ scale: [1, 1.04, 1], opacity: [0.15, 0.35, 0.15] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      />
      {content}
    </div>
  )
}
