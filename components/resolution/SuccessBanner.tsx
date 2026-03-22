'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { usePipelineStore } from '@/store/pipelineStore'

export default function SuccessBanner() {
  const status = usePipelineStore((s) => s.status)
  const finalCode = usePipelineStore((s) => s.finalCode)

  const handleCopy = () => {
    if (finalCode) navigator.clipboard.writeText(finalCode)
  }

  return (
    <AnimatePresence>
      {status === 'fixed' && (
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
          style={{
            backgroundColor: 'rgba(16,185,129,0.12)',
            borderBottom: '1px solid rgba(16,185,129,0.35)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 text-lg">✓</span>
            <div>
              <p className="text-sm font-semibold text-emerald-400">Code Fixed</p>
              <p className="text-xs" style={{ color: 'var(--war-text-3)' }}>All agents confirmed the patch is correct.</p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs"
          >
            Copy Fixed Code
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
