import { AuthShell } from './AuthShell'
import { TotpEnrollFlow } from './TotpEnrollFlow'

export function MfaEnroll({ onVerified }: { onVerified: () => void }) {
  return (
    <AuthShell
      title="Set up two-factor authentication"
      subtitle="Required before you can access the dashboard (BUILD_PROMPT §9)."
    >
      <TotpEnrollFlow
        friendlyName="Primary"
        instructions="Scan this QR code with an authenticator app (e.g. Google Authenticator, 1Password), or enter the secret manually."
        onVerified={onVerified}
      />
    </AuthShell>
  )
}
