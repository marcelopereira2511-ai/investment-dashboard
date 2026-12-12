import { useState, type ReactNode } from 'react'
import { DevStateContext, type HistoryMode } from './devStateContext'
import type { SyncState } from './types'

/**
 * Always ships (tiny, no UI) — this is the shared state the real screens read, not the dev
 * panel itself. Defaults exactly match today's behavior (ok / demo); only the dev-only panel
 * (src/components/DevPanel.tsx, stripped from production) ever calls the setters.
 */
export function DevStateProvider({ children }: { children: ReactNode }) {
  const [syncState, setSyncState] = useState<SyncState>('ok')
  const [historyMode, setHistoryMode] = useState<HistoryMode>('demo')

  return (
    <DevStateContext.Provider value={{ syncState, setSyncState, historyMode, setHistoryMode }}>
      {children}
    </DevStateContext.Provider>
  )
}
