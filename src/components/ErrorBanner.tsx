import { OctagonAlert } from 'lucide-react'

interface ErrorBannerProps {
  message: string
}

/**
 * BUILD_PROMPT §7.6 — no dismiss control exists in the markup at all, not just hidden by
 * CSS, because it must stay visible until a sync actually succeeds.
 */
export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-center gap-4 px-6 py-4 text-white"
      style={{ background: 'var(--color-status-error)', boxShadow: 'var(--shadow-lg)' }}
    >
      <OctagonAlert size={32} aria-hidden="true" className="shrink-0" />
      <div>
        <h2 className="text-sm font-bold tracking-wide uppercase">Broker sync error</h2>
        <p className="text-sm opacity-90">{message} — data will stop refreshing until the next sync succeeds.</p>
      </div>
    </div>
  )
}
