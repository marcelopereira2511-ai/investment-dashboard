import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Info } from 'lucide-react'

interface InfoPopoverProps {
  label: string
  children: ReactNode
}

/**
 * A real toggle button (keyboard + screen-reader reachable), not a hover-only tooltip —
 * BUILD_PROMPT §7.4 requires this popover to be permanently available, not a hover nicety.
 */
export function InfoPopover({ label, children }: InfoPopoverProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1 rounded text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ color: 'var(--color-text-muted)', outlineColor: 'var(--color-ring)' }}
      >
        <Info size={14} aria-hidden="true" />
        {label}
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className="absolute right-0 z-20 mt-2 w-80 rounded-lg border p-4 text-sm"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
