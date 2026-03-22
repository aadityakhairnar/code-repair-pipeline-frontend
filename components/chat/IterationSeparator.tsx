import { Separator } from '@/components/ui/separator'

interface Props {
  iteration: number
}

export default function IterationSeparator({ iteration }: Props) {
  return (
    <div className="flex items-center gap-3 py-3 px-1">
      <Separator className="flex-1 bg-[var(--war-border)]" />
      <span
        className="text-xs font-mono whitespace-nowrap px-2 py-0.5 rounded"
        style={{
          color: 'var(--war-cyan)',
          backgroundColor: 'var(--war-cyan-glow)',
          border: '1px solid var(--war-border)',
        }}
      >
        Iteration {iteration}
      </span>
      <Separator className="flex-1 bg-[var(--war-border)]" />
    </div>
  )
}
