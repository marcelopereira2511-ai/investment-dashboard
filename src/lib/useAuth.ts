import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

export type AuthStage = 'loading' | 'signed_out' | 'needs_enrollment' | 'needs_challenge' | 'needs_backup' | 'authenticated'

/**
 * Single-user, TOTP-required auth (BUILD_PROMPT §9). A session alone (aal1) is never
 * enough — the app only unlocks once the session reaches aal2, either by completing an
 * MFA challenge (factor already enrolled) or by enrolling TOTP for the first time. With
 * exactly one verified factor and no self-service sign-up, a lost device would lock the
 * account out forever, so a second (backup) factor is prompted for once per session.
 */
export function useAuth() {
  const [stage, setStage] = useState<AuthStage>('loading')
  const [session, setSession] = useState<Session | null>(null)
  const backupDismissedRef = useRef(false)

  const evaluate = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession)

    if (!nextSession) {
      setStage('signed_out')
      return
    }

    const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aalError) {
      setStage('signed_out')
      return
    }

    if (aal.currentLevel !== 'aal2') {
      const { data: factors } = await supabase.auth.mfa.listFactors()
      setStage((factors?.totp.length ?? 0) > 0 ? 'needs_challenge' : 'needs_enrollment')
      return
    }

    const { data: factors } = await supabase.auth.mfa.listFactors()
    const totpCount = factors?.totp.length ?? 0
    setStage(totpCount < 2 && !backupDismissedRef.current ? 'needs_backup' : 'authenticated')
  }, [])

  const refresh = useCallback(() => {
    supabase.auth.getSession().then(({ data }) => evaluate(data.session))
  }, [evaluate])

  const dismissBackupPrompt = useCallback(() => {
    backupDismissedRef.current = true
    setStage('authenticated')
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => evaluate(data.session))
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      evaluate(nextSession)
    })
    return () => subscription.subscription.unsubscribe()
  }, [evaluate])

  return { stage, session, refresh, dismissBackupPrompt }
}
