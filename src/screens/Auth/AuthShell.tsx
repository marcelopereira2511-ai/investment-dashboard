import type { ReactNode } from 'react'
import { Landmark } from 'lucide-react'
import { Card } from '../../components/Card'

interface AuthShellProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div
      className="flex h-screen items-center justify-center"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}
    >
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Landmark size={28} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle && (
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <Card>{children}</Card>
      </div>
    </div>
  )
}
