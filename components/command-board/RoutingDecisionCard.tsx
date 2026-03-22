'use client'

import { Badge } from '@/components/ui/badge'
import { usePipelineStore } from '@/store/pipelineStore'

const VERDICT_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  retry_same:      { bg: 'rgba(234,179,8,0.12)',  color: '#eab308', label: 'Retry Same' },
  retry_different: { bg: 'rgba(249,115,22,0.12)', color: '#f97316', label: 'Retry Diff' },
  rediagnose:      { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', label: 'Rediagnose' },
  fixed:           { bg: 'rgba(16,185,129,0.12)', color: '#10b981', label: 'Fixed ✓' },
  escalated:       { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', label: 'Escalated' },
}

export default function RoutingDecisionCard() {
  const decision = usePipelineStore((s) => s.lastRoutingDecision)
  const verdict = usePipelineStore((s) => s.latestVikramVerdict)

  return (
    <div>
      <p className="text-[10px] font-mono uppercase tracking-widest text-white/25 mb-2">
        Last Move
      </p>
      {!decision ? (
        <p className="text-xs text-white/25 italic">Awaiting...</p>
      ) : (
        <div className="space-y-1.5">
          {(() => {
            const style = VERDICT_STYLE[decision.decision] ?? { bg: 'rgba(255,255,255,0.06)', color: '#fff', label: decision.decision }
            return (
              <span
                className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: style.bg, color: style.color }}
              >
                {style.label}
              </span>
            )
          })()}
          <p className="text-[11px] text-white/35 leading-relaxed line-clamp-3">
            {decision.reason}
          </p>
        </div>
      )}

      {verdict && (
        <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--war-border)' }}>
          <p className="text-[10px] font-mono uppercase tracking-widest text-white/25 mb-1.5">
            Vikram Score
          </p>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold font-mono" style={{ color: 'var(--war-cyan)' }}>
              {verdict.quality_score}
              <span className="text-xs text-white/30 font-normal">/10</span>
            </span>
            <Badge variant="outline" className="text-[9px] border-white/10 text-white/40">
              {verdict.verdict}
            </Badge>
          </div>
          {verdict.notes && (
            <p className="text-[11px] text-white/35 mt-1 line-clamp-2">{verdict.notes}</p>
          )}
        </div>
      )}
    </div>
  )
}
