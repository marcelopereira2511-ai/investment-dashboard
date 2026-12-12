import { useLocation } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import type { SyncStatus } from '../lib/types'
import { formatDateTimeLisbon } from '../lib/format'
import { SyncStatusIndicator } from './SyncStatusIndicator'
import { useTheme } from '../lib/useTheme'
import { supabase } from '../lib/supabaseClient'

const TITLES: Record<string, string> = {
  '/': 'Overview',
  '/dca': 'Monthly DCA Split',
  '/scorecard': 'ETF Evaluation Scorecard',
  '/history': 'Historical Performance & Drift',
  '/settings': 'Settings — Target Allocation',
}

export function Header({ syncStatus }: { syncStatus: SyncStatus }) {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const title = TITLES[pathname] ?? 'Overview'

  return (
    <header
      className="flex h-16 shrink-0 items-center justify-between border-b px-8"
      style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
    >
      <h1 className="text-xl font-semibold">{title}</h1>
      <div
        className="flex items-center gap-4 rounded-full border px-4 py-1.5 text-sm"
        style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
      >
        <SyncStatusIndicator state={syncStatus.state} />
        <div className="h-4 w-px" style={{ background: 'var(--color-border)' }} />
        <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
          Data as of: {formatDateTimeLisbon(syncStatus.lastStatementAt)}
        </span>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="cursor-pointer rounded-md p-1 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: 'var(--color-ring)' }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          aria-label="Sign out"
          className="cursor-pointer rounded-md p-1 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: 'var(--color-ring)' }}
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  )
}
