import { useState } from 'react'
import { useDevState, type HistoryMode } from '../lib/devStateContext'
import type { SyncState } from '../lib/types'

const SYNC_OPTIONS: SyncState[] = ['ok', 'stale', 'error']
const HISTORY_OPTIONS: HistoryMode[] = ['demo', 'empty']

/**
 * Dev-only tool for reaching UI states that exist in code but aren't otherwise reachable
 * from the running app (sync error/stale banners, History's empty state) — never rendered
 * in production. Drives the same devState the real screens read; it holds no state of its
 * own for sync/history, only its own open/closed flag.
 */
export function DevPanel() {
  const [open, setOpen] = useState(false)
  const { syncState, setSyncState, historyMode, setHistoryMode } = useDevState()

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Dev state switcher"
        className="fixed right-4 bottom-4 z-50 cursor-pointer rounded-full px-3 py-2 text-xs font-semibold text-white shadow-lg"
        style={{ background: 'var(--color-status-warn)' }}
      >
        DEV
      </button>
    )
  }

  return (
    <div
      role="region"
      aria-label="Dev state switcher"
      className="fixed right-4 bottom-4 z-50 w-64 rounded-lg border p-4 text-sm"
      style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-lg)' }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-semibold">Dev state switcher</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="cursor-pointer text-xs"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Close
        </button>
      </div>

      <p className="mb-1 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
        Sync status
      </p>
      <div className="mb-3 flex gap-1">
        {SYNC_OPTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSyncState(s)}
            className="flex-1 cursor-pointer rounded border px-2 py-1 text-xs capitalize"
            style={{
              borderColor: 'var(--color-border)',
              background: syncState === s ? 'var(--color-text)' : 'transparent',
              color: syncState === s ? 'var(--color-text-inverted)' : 'var(--color-text)',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <p className="mb-1 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
        History data
      </p>
      <div className="flex gap-1">
        {HISTORY_OPTIONS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setHistoryMode(m)}
            className="flex-1 cursor-pointer rounded border px-2 py-1 text-xs capitalize"
            style={{
              borderColor: 'var(--color-border)',
              background: historyMode === m ? 'var(--color-text)' : 'transparent',
              color: historyMode === m ? 'var(--color-text-inverted)' : 'var(--color-text)',
            }}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}
