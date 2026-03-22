'use client'

import WarRoomHeader from './WarRoomHeader'
import MainPanel from './MainPanel'
import TeamChat from '@/components/chat/TeamChat'
import SuccessBanner from '@/components/resolution/SuccessBanner'
import EscalationPanel from '@/components/resolution/EscalationPanel'

export default function WarRoom() {
  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ backgroundColor: 'var(--war-bg)' }}
    >
      <SuccessBanner />
      <EscalationPanel />
      <WarRoomHeader />

      <div className="flex-1 overflow-hidden flex">
        {/* Left: Team + Live Chat */}
        <div style={{
          width: 320, minWidth: 260, maxWidth: 400, flexShrink: 0,
          borderRight: '1px solid var(--war-border)',
        }}>
          <TeamChat />
        </div>

        {/* Right: Code diff + Test output */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <MainPanel />
        </div>
      </div>
    </div>
  )
}
