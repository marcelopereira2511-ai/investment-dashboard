import { useEffect, useState } from 'react'
import { ShieldCheck, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { formatDateLisbon } from '../../lib/format'
import { Card } from '../../components/Card'
import { TotpEnrollFlow } from '../Auth/TotpEnrollFlow'

interface FactorRow {
  id: string
  friendlyName: string
  createdAt: string
}

/**
 * Ongoing factor management — separate from the one-time onboarding prompts in
 * src/screens/Auth. Lets the single user add more authenticators later (if they skipped
 * the backup prompt) or remove one, while always keeping at least one enrolled.
 */
export function SecurityFactors() {
  const [factors, setFactors] = useState<FactorRow[] | null>(null)
  const [adding, setAdding] = useState(false)
  const [confirmingRemoveId, setConfirmingRemoveId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function loadFactors() {
    const { data, error: listError } = await supabase.auth.mfa.listFactors()
    if (listError) {
      setError(listError.message)
      return
    }
    setFactors(
      (data?.totp ?? []).map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name ?? 'Authenticator',
        createdAt: f.created_at,
      })),
    )
  }

  useEffect(() => {
    loadFactors()
  }, [])

  async function handleRemove(factorId: string) {
    setError(null)
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId })
    if (unenrollError) {
      setError(unenrollError.message)
      return
    }
    setConfirmingRemoveId(null)
    loadFactors()
  }

  const nextFriendlyName = `Authenticator ${(factors?.length ?? 0) + 1}`

  return (
    <Card title="Security — Authenticators">
      {error && (
        <p role="alert" className="mb-3 text-sm" style={{ color: 'var(--color-status-error)' }}>
          {error}
        </p>
      )}

      {factors === null ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      ) : (
        <ul className="mb-4 space-y-2">
          {factors.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between border-b pb-2 text-sm"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="flex items-center gap-2">
                <ShieldCheck size={14} aria-hidden="true" style={{ color: 'var(--color-status-ok)' }} />
                {f.friendlyName}
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  added {formatDateLisbon(f.createdAt)}
                </span>
              </span>
              {confirmingRemoveId === f.id ? (
                <span className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRemove(f.id)}
                    className="cursor-pointer text-xs font-semibold"
                    style={{ color: 'var(--color-status-error)' }}
                  >
                    Confirm remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingRemoveId(null)}
                    className="cursor-pointer text-xs"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={factors.length <= 1}
                  onClick={() => setConfirmingRemoveId(f.id)}
                  title={factors.length <= 1 ? 'Keep at least one authenticator enrolled' : undefined}
                  className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <TotpEnrollFlow
          friendlyName={nextFriendlyName}
          instructions={`Scan this QR code with another device or app to add "${nextFriendlyName}".`}
          onVerified={() => {
            setAdding(false)
            loadFactors()
          }}
          secondaryAction={{ label: 'Cancel', onClick: () => setAdding(false) }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium"
          style={{ borderColor: 'var(--color-border)' }}
        >
          Add another authenticator
        </button>
      )}
    </Card>
  )
}
