import { AuthShell } from './AuthShell'
import { TotpEnrollFlow } from './TotpEnrollFlow'

/**
 * Prompted once per session right after the primary factor reaches aal2. Sign-up is
 * disabled and this is the only account, so a single authenticator with no backup means a
 * lost/reset device locks the account out permanently — a second factor mitigates that.
 */
export function MfaEnrollBackup({ onVerified, onSkip }: { onVerified: () => void; onSkip: () => void }) {
  return (
    <AuthShell
      title="Add a backup authenticator"
      subtitle="Recommended: register it on a second device or a different app, so losing one doesn't lock you out."
    >
      <TotpEnrollFlow
        friendlyName="Backup"
        instructions="Scan this QR code with a second authenticator app or device, or enter the secret manually."
        onVerified={onVerified}
        secondaryAction={{ label: 'Skip for now — add it later in Settings', onClick: onSkip }}
      />
    </AuthShell>
  )
}
