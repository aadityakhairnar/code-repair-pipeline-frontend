'use client'

import { usePipelineStore } from '@/store/pipelineStore'
import SubmissionView from '@/components/submission/SubmissionView'
import WarRoom from './WarRoom'

export default function WarRoomPage() {
  const status = usePipelineStore((s) => s.status)

  if (status === 'idle') {
    return <SubmissionView />
  }

  return <WarRoom />
}
