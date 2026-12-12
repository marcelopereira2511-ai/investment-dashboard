import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell } from './AuthShell'

export function MfaChallenge({ onVerified }: { onVerified: () => void }) {
  const [factorId, setFactorId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    supabase.auth.mfa.listFactors().then(({ data, error: listError }) => {
      if (cancelled) return
      if (listError || !data?.totp[0]) {
        setError(listError?.message ?? 'No enrolled authenticator found.')
        return
      }
      setFactorId(data.totp[0].id)
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!factorId) return
    setSubmitting(true)
    setError(null)
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    setSubmitting(false)
    if (verifyError) {
      setError('Invalid code — check the time on your device and try again.')
      return
    }
    onVerified()
  }

  return (
    <AuthShell title="Two-factor authentication" subtitle="Enter the code from your authenticator app">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">6-digit code</span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            autoFocus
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
          disabled={submitting || !factorId}
          className="w-full cursor-pointer rounded-md py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)' }}
        >
          {submitting ? 'Verifying…' : 'Verify'}
        </button>
      </form>
    </AuthShell>
  )
}
