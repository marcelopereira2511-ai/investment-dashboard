import { CheckCircle2, Clock, OctagonAlert } from 'lucide-react'
import type { SyncState } from '../lib/types'
import { Badge } from './Badge'

const CONFIG: Record<SyncState, { variant: 'ok' | 'warn' | 'error'; icon: React.ReactNode; label: string }> = {
  ok: { variant: 'ok', icon: <CheckCircle2 size={16} />, label: 'Synced' },
  stale: { variant: 'warn', icon: <Clock size={16} />, label: 'Data stale (>2 business days)' },
  error: { variant: 'error', icon: <OctagonAlert size={16} />, label: 'Sync error' },
}

export function SyncStatusIndicator({ state }: { state: SyncState }) {
  const config = CONFIG[state]
  return (
    <Badge variant={config.variant} icon={config.icon}>
      {config.label}
    </Badge>
  )
}
