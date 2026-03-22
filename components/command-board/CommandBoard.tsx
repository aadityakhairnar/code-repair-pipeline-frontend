'use client'

import { Separator } from '@/components/ui/separator'
import AgentRoster from './AgentRoster'
import IterationTracker from './IterationTracker'
import RoutingDecisionCard from './RoutingDecisionCard'

export default function CommandBoard() {
  return (
    <div
      className="h-full flex flex-col px-3 py-3 overflow-y-auto"
      style={{ backgroundColor: 'var(--war-surface)', borderRight: '1px solid var(--war-border)' }}
    >
      <AgentRoster />
      <Separator className="my-3 bg-[var(--war-border)]" />
      <IterationTracker />
      <Separator className="my-3 bg-[var(--war-border)]" />
      <RoutingDecisionCard />
    </div>
  )
}
