'use client'

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { usePipelineStore } from '@/store/pipelineStore'
import CodeTab from './CodeTab'
import TerminalTab from './TerminalTab'

function NotificationDot() {
  return (
    <span
      className="inline-block rounded-full ml-1.5"
      style={{ width: 6, height: 6, backgroundColor: 'var(--war-cyan)', flexShrink: 0 }}
    />
  )
}

export default function RightPanel() {
  const activeTab = usePipelineStore((s) => s.activeTab)
  const tabNotifications = usePipelineStore((s) => s.tabNotifications)
  const setActiveTab = usePipelineStore((s) => s.setActiveTab)
  const clearTabNotification = usePipelineStore((s) => s.clearTabNotification)

  function handleTabChange(tab: string) {
    const t = tab as 'code' | 'terminal'
    setActiveTab(t)
    clearTabNotification(t)
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className="h-full flex flex-col"
      style={{ backgroundColor: 'var(--war-bg)' }}
    >
      <div
        className="shrink-0 px-3 pt-2"
        style={{ borderBottom: '1px solid var(--war-border)' }}
      >
        <TabsList className="bg-white/5 h-8">
          <TabsTrigger value="code" className="text-xs flex items-center gap-0.5 h-7 px-3">
            Code
            {tabNotifications.code && <NotificationDot />}
          </TabsTrigger>
          <TabsTrigger value="terminal" className="text-xs flex items-center gap-0.5 h-7 px-3">
            Terminal
            {tabNotifications.terminal && <NotificationDot />}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="code" className="flex-1 overflow-hidden mt-0 p-0">
        <CodeTab />
      </TabsContent>
      <TabsContent value="terminal" className="flex-1 overflow-hidden mt-0 p-0">
        <TerminalTab />
      </TabsContent>
    </Tabs>
  )
}
