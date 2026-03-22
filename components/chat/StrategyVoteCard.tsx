'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePipelineStore } from '@/store/pipelineStore'
import { usePipeline } from '@/hooks/usePipeline'

export default function StrategyVoteCard() {
  const fixStrategies = usePipelineStore((s) => s.fixStrategies)
  const status = usePipelineStore((s) => s.status)
  const { sendHint } = usePipeline()
  const [voted, setVoted] = useState<number | null>(null)

  if (!fixStrategies || fixStrategies.length === 0) return null
  if (status !== 'running') return null

  async function handleVote(strategyId: number, approach: string) {
    setVoted(strategyId)
    await sendHint(`Use strategy ${strategyId}: ${approach}`)
  }

  return (
    <div className="px-3 py-2">
      <Card
        className="border-0"
        style={{
          backgroundColor: 'var(--war-surface-2)',
          border: '1px solid var(--war-border)',
        }}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--war-cyan)' }}>
            Priya&apos;s Fix Strategies
          </CardTitle>
          <p className="text-xs text-white/40 mt-0.5">Vote to guide Arjun&apos;s next decision</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {voted !== null ? (
            <p className="text-sm text-green-400 py-1">✓ Hint sent to Arjun</p>
          ) : (
            fixStrategies.map((strategy) => (
              <div
                key={strategy.id}
                className="flex items-start gap-3 p-2.5 rounded-lg cursor-pointer transition-colors"
                style={{ backgroundColor: 'var(--war-surface)', border: '1px solid var(--war-border)' }}
              >
                <Badge className="mt-0.5 shrink-0 text-[10px]" style={{ backgroundColor: 'var(--war-cyan-glow)', color: 'var(--war-cyan)', border: '1px solid var(--war-cyan-dim)' }}>
                  #{strategy.priority}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/85 font-medium">{strategy.approach}</p>
                  <p className="text-xs text-white/40 mt-0.5">{strategy.rationale}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 text-xs h-7 border-white/10 hover:bg-white/10"
                  onClick={() => handleVote(strategy.id, strategy.approach)}
                >
                  Select
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
