'use client'

import dynamic from 'next/dynamic'

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full rounded-lg animate-pulse"
        style={{ height: 280, backgroundColor: '#0d1117' }}
      />
    ),
  }
)

const PLACEHOLDER = `def add(a, b):
    return a - b  # Bug: should be a + b
`

interface Props {
  value: string
  onChange: (value: string) => void
}

export default function MonacoCodeInput({ value, onChange }: Props) {
  return (
    <div
      className="w-full rounded-lg overflow-hidden"
      style={{ border: '1px solid var(--war-border)' }}
    >
      <MonacoEditor
        height={280}
        value={value}
        defaultValue={PLACEHOLDER}
        language="python"
        theme="vs-dark"
        onChange={(v) => onChange(v ?? '')}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          padding: { top: 12, bottom: 12 },
          wordWrap: 'on',
        }}
      />
    </div>
  )
}
