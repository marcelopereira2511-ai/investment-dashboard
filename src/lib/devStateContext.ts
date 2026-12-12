import { createContext, useContext } from 'react'
import type { SyncState } from './types'

export type HistoryMode = 'demo' | 'empty'

export interface DevStateValue {
  syncState: SyncState
  setSyncState: (s: SyncState) => void
  historyMode: HistoryMode
  setHistoryMode: (m: HistoryMode) => void
}

export const DevStateContext = createContext<DevStateValue | null>(null)

export function useDevState(): DevStateValue {
  const ctx = useContext(DevStateContext)
  if (!ctx) throw new Error('useDevState must be used within DevStateProvider')
  return ctx
}
