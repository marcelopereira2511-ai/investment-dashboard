import type { ReactNode } from 'react'

interface CardProps {
  title?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Card({ title, action, children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-lg border p-6 ${className}`}
      style={{
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {title && (
        <div
          className="mb-4 flex items-center justify-between border-b pb-2"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <h3 className="text-base font-semibold">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}
