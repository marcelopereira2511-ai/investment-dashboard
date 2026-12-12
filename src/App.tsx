import { useMemo } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { ErrorBanner } from './components/ErrorBanner'
import { DevPanel } from './components/DevPanel'
import { Overview } from './screens/Overview/Overview'
import { MonthlyDca } from './screens/MonthlyDca/MonthlyDca'
import { EtfScorecard } from './screens/EtfScorecard/EtfScorecard'
import { History } from './screens/History/History'
import { TargetAllocation } from './screens/Settings/TargetAllocation'
import { Login } from './screens/Auth/Login'
import { MfaEnroll } from './screens/Auth/MfaEnroll'
import { MfaEnrollBackup } from './screens/Auth/MfaEnrollBackup'
import { MfaChallenge } from './screens/Auth/MfaChallenge'
import { DEMO_SYNC_STATUS } from './lib/fixtures'
import { useAuth } from './lib/useAuth'
import { DevStateProvider } from './lib/DevStateProvider'
import { useDevState } from './lib/devStateContext'
import type { SyncStatus } from './lib/types'

const FOUR_DAYS_MS = 4 * 24 * 60 * 60 * 1000

function DashboardContent() {
  const { syncState } = useDevState()

  // Sync state comes from the shared dev-state store (default 'ok', matching production
  // behavior exactly) — the dev panel is the only thing that ever changes it. Memoized so
  // `Date.now()` (impure) only runs when syncState actually changes, not on every render.
  const syncStatus: SyncStatus = useMemo(
    () => ({
      ...DEMO_SYNC_STATUS,
      state: syncState,
      lastStatementAt:
        syncState === 'stale' ? new Date(Date.now() - FOUR_DAYS_MS).toISOString() : DEMO_SYNC_STATUS.lastStatementAt,
    }),
    [syncState],
  )

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}>
        <Sidebar />
        <div className="flex h-full w-full flex-col overflow-hidden">
          <Header syncStatus={syncStatus} />
          {syncStatus.state === 'error' && (
            <ErrorBanner message={syncStatus.errorMessage ?? 'Authentication with the broker API has lapsed.'} />
          )}
          <main className="flex-1 overflow-y-auto p-8">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/dca" element={<MonthlyDca />} />
              <Route path="/scorecard" element={<EtfScorecard />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<TargetAllocation />} />
            </Routes>
          </main>
        </div>
      </div>
      {import.meta.env.DEV && <DevPanel />}
    </BrowserRouter>
  )
}

function DashboardShell() {
  return (
    <DevStateProvider>
      <DashboardContent />
    </DevStateProvider>
  )
}

function App() {
  const { stage, refresh, dismissBackupPrompt } = useAuth()

  switch (stage) {
    case 'loading':
      return null
    case 'signed_out':
      return <Login />
    case 'needs_enrollment':
      return <MfaEnroll onVerified={refresh} />
    case 'needs_challenge':
      return <MfaChallenge onVerified={refresh} />
    case 'needs_backup':
      return <MfaEnrollBackup onVerified={refresh} onSkip={dismissBackupPrompt} />
    case 'authenticated':
      return <DashboardShell />
  }
}

export default App
