import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

interface EnrollData {
  factorId: string
  qrCode: string
  secret: string
}

interface SecondaryAction {
  label: string
  onClick: () => void
}

interface TotpEnrollFlowProps {
  /** Distinguishes factors in Supabase — e.g. 'Primary' / 'Backup' (BUILD_PROMPT §9 wants both). */
  friendlyName: string
  instructions: string
  onVerified: () => void
  /** e.g. "Skip for now" during onboarding, or "Cancel" inside Settings. */
  secondaryAction?: SecondaryAction
}

/**
 * The actual enroll → scan → verify steps for one TOTP factor, with no page chrome — used
 * both full-page (onboarding, via AuthShell) and inline (Settings > Security).
 */
export function TotpEnrollFlow({ friendlyName, instructions, onVerified, secondaryAction }: TotpEnrollFlowProps) {
  const [enrollData, setEnrollData] = useState<EnrollData | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Guards the one real enroll() network call against React StrictMode's dev-mode
  // double-invoke of effects. The old `let cancelled` pattern let the *first* (StrictMode
  // "throwaway") invocation's request still complete server-side — creating an unverified
  // factor — while discarding its response client-side, and then fired a *second* real
  // enroll() call that Supabase rejects with `mfa_factor_name_conflict` because the first
  // one's name is already taken. That's the orphaned-factor bug: the server-side call
  // always succeeded, only the client accounting was wrong.
  const startedRef = useRef(false)

  async function findStaleUnverifiedFactor(name: string) {
    const { data, error: listError } = await supabase.auth.mfa.listFactors()
    if (listError) {
      console.error('[TotpEnrollFlow] listFactors() failed while resolving a name conflict', listError)
      return null
    }
    return data.all.find((f) => f.friendly_name === name && f.factor_type === 'totp' && f.status === 'unverified') ?? null
  }

  async function startEnrollment(name: string, isRetryAfterConflict = false) {
    setError(null)
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: name })

    if (enrollError) {
      // Supabase never re-exposes a factor's secret/QR after it was created, so on a name
      // conflict the only way to get the user a *working* QR is to remove the leftover
      // unverified factor and enroll fresh — not literally resume the old one.
      if (enrollError.code === 'mfa_factor_name_conflict' && !isRetryAfterConflict) {
        const stale = await findStaleUnverifiedFactor(name)
        if (stale) {
          const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: stale.id })
          if (unenrollError) {
            console.error('[TotpEnrollFlow] could not remove the stale unverified factor', unenrollError)
          } else {
            await startEnrollment(name, true)
            return
          }
        }
      }
      console.error('[TotpEnrollFlow] enroll() failed', enrollError)
      setError(enrollError.message)
      return
    }

    if (!data.totp.qr_code) {
      console.error('[TotpEnrollFlow] enroll() succeeded but returned no QR code', data)
      setError('The authenticator app could not be set up (no QR code was returned). Try again.')
      return
    }

    setEnrollData({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret })
  }

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    startEnrollment(friendlyName)
    // Intentionally fire-once-per-mount via startedRef, not the dependency array — see the
    // startedRef comment above. friendlyName is fixed for the lifetime of a given mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleRetry() {
    startedRef.current = false
    setError(null)
    startedRef.current = true
    startEnrollment(friendlyName)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!enrollData) return
    setSubmitting(true)
    setError(null)
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId: enrollData.factorId,
      code,
    })
    setSubmitting(false)
    if (verifyError) {
      console.error('[TotpEnrollFlow] challengeAndVerify() failed', verifyError)
      setError('Invalid code — check the time on your device and try again.')
      return
    }
    onVerified()
  }

  if (!enrollData) {
    return (
      <div className="space-y-3">
        <p
          role={error ? 'alert' : undefined}
          className="text-sm"
          style={{ color: error ? 'var(--color-status-error)' : 'var(--color-text-muted)' }}
        >
          {error ?? 'Preparing enrollment…'}
        </p>
        {error && (
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer text-sm font-semibold"
            style={{ color: 'var(--color-text)' }}
          >
            Try again
          </button>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
        {instructions}
      </p>
      <img src={enrollData.qrCode} alt={`${friendlyName} authenticator QR code`} className="mx-auto h-40 w-40" />
      <p className="text-center font-mono text-xs break-all" style={{ color: 'var(--color-text-muted)' }}>
        {enrollData.secret}
      </p>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">6-digit code</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={code}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-center tabular-nums focus-visible:outline-2"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', outlineColor: 'var(--color-ring)' }}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm" style={{ color: 'var(--color-status-error)' }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="w-full cursor-pointer rounded-md py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)' }}
      >
        {submitting ? 'Verifying…' : `Verify and enable ${friendlyName}`}
      </button>
      {secondaryAction && (
        <button
          type="button"
          onClick={secondaryAction.onClick}
          className="w-full cursor-pointer text-center text-sm"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {secondaryAction.label}
        </button>
      )}
    </form>
  )
}
