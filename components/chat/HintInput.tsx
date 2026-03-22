'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePipeline } from '@/hooks/usePipeline'

export default function HintInput() {
  const [message, setMessage] = useState('')
  const { sendHint } = usePipeline()

  async function handleSend() {
    const trimmed = message.trim()
    if (!trimmed) return
    setMessage('')
    await sendHint(trimmed)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className="flex gap-2 px-3 py-2.5"
      style={{ borderTop: '1px solid var(--war-border)' }}
    >
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message the team..."
        className="flex-1 rounded-lg h-9 text-sm"
        style={{
          backgroundColor: 'var(--war-bg)',
          border: '1px solid var(--war-border)',
          color: 'var(--war-text)',
        }}
      />
      <Button
        size="sm"
        onClick={handleSend}
        disabled={!message.trim()}
        className="h-9 px-4 text-xs font-medium shrink-0"
        style={{
          backgroundColor: 'var(--war-cyan-glow)',
          color: 'var(--war-cyan)',
          border: '1px solid var(--war-cyan-dim)',
        }}
      >
        Send
      </Button>
    </div>
  )
}
