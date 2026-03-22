'use client'

import { useEffect, useRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { usePipelineStore } from '@/store/pipelineStore'
import AgentMessage from './AgentMessage'
import SystemMessage from './SystemMessage'
import IterationSeparator from './IterationSeparator'
import type { ChatMessage } from '@/lib/types'

// Interleave iteration separators between messages when iteration changes
function buildFeedItems(messages: ChatMessage[]) {
  const items: Array<{ type: 'message'; msg: ChatMessage } | { type: 'separator'; iteration: number }> = []
  let lastIteration: number | null = null

  for (const msg of messages) {
    const iter = msg.iteration ?? null
    if (iter !== null && iter !== lastIteration) {
      items.push({ type: 'separator', iteration: iter })
      lastIteration = iter
    }
    items.push({ type: 'message', msg })
  }
  return items
}

export default function ChatFeed() {
  const messages  = usePipelineStore((s) => s.messages)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const items = buildFeedItems(messages)

  return (
    <ScrollArea className="flex-1 h-full">
      <div className="py-2">
        {items.length === 0 && (
          <div className="flex items-center justify-center h-32 text-sm font-mono" style={{ color: 'var(--war-text-4)' }}>
            Awaiting pipeline start...
          </div>
        )}
        {items.map((item, i) => {
          if (item.type === 'separator') {
            return <IterationSeparator key={`sep-${item.iteration}-${i}`} iteration={item.iteration} />
          }
          const { msg } = item
          if (msg.type === 'system') {
            return <SystemMessage key={msg.id} msg={msg} />
          }
          return <AgentMessage key={msg.id} msg={msg} />
        })}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
