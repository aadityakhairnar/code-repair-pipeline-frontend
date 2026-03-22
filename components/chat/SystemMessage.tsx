import type { ChatMessage } from '@/lib/types'

interface Props {
  msg: ChatMessage
}

export default function SystemMessage({ msg }: Props) {
  return (
    <div
      className="mx-2 my-1 px-3 py-2 rounded-lg text-sm"
      style={{
        backgroundColor: 'rgba(239,68,68,0.08)',
        border: '1px solid rgba(239,68,68,0.25)',
        color: '#DC2626',
      }}
    >
      <span className="font-semibold text-red-400 mr-2">⚠ System</span>
      {msg.message}
    </div>
  )
}
