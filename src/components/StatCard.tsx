import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string
  sublabel?: string
  icon?: ReactNode
}

export function StatCard({ label, value, sublabel, icon }: StatCardProps) {
  return (
    <Card>
      <p className="mb-1 flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>
        {icon && (
          <span aria-hidden="true" className="inline-flex">
            {icon}
          </span>
        )}
        {label}
      </p>
      <p className="text-3xl font-bold tabular-nums">{value}</p>
      {sublabel && (
        <p className="mt-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {sublabel}
        </p>
      )}
    </Card>
  )
}
