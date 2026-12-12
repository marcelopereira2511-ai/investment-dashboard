import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell } from './AuthShell'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)
    if (signInError) {
      // Generic message — never confirm which part (email vs password) was wrong.
      setError('Invalid email or password.')
    }
    // On success, useAuth's onAuthStateChange listener picks up the new session.
  }

  return (
    <AuthShell title="Portfolio" subtitle="Sign in to continue">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Email</span>
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            className="w-full rounded-md border px-3 py-2 focus-visible:outline-2"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', outlineColor: 'var(--color-ring)' }}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            className="w-full rounded-md border px-3 py-2 focus-visible:outline-2"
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
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
