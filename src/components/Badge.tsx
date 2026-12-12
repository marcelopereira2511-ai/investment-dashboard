import type { ReactNode } from 'react'

type BadgeVariant = 'ok' | 'warn' | 'error' | 'neutral'

const VARIANT_COLOR: Record<BadgeVariant, string> = {
  ok: 'var(--color-status-ok)',
  warn: 'var(--color-status-warn)',
  error: 'var(--color-status-error)',
  neutral: 'var(--color-text-muted)',
}

interface BadgeProps {
  variant: BadgeVariant
  icon: ReactNode
  children: ReactNode
}

/**
 * Icon + text label, always. Color alone is never the signal — a screen-reader user or
 * anyone with color-vision deficiency must get the same information from the text.
 */
export function Badge({ variant, icon, children }: BadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold"
      style={{ color: VARIANT_COLOR[variant] }}
    >
      <span aria-hidden="true" className="inline-flex shrink-0">
        {icon}
      </span>
      {children}
    </span>
  )
}
