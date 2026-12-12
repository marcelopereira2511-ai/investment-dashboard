import { AlertTriangle } from 'lucide-react'
import type { AllocationRow } from '../../lib/types'
import { DEVIATION_ALERT_THRESHOLD_PP } from '../../lib/allocation'
import { formatSignedPp } from '../../lib/format'

interface DeviationChartProps {
  rows: AllocationRow[]
}

/**
 * Diverging bars centered at 0pp with a shaded ±5pp reference band. Built with plain
 * positioned divs rather than a charting library: every value already renders as visible
 * text next to its bar, and the alert state is an icon + label (not the bar's color alone).
 */
export function DeviationChart({ rows }: DeviationChartProps) {
  const maxAbsDeviation = Math.max(10, ...rows.map((r) => Math.ceil(Math.abs(r.deviationPp) / 5) * 5))
  const domainMax = maxAbsDeviation

  const toPct = (v: number) => ((v + domainMax) / (domainMax * 2)) * 100

  const bandLeft = toPct(-DEVIATION_ALERT_THRESHOLD_PP)
  const bandWidth = toPct(DEVIATION_ALERT_THRESHOLD_PP) - bandLeft
  const centerPct = toPct(0)

  return (
    <div>
      <div className="space-y-3">
        {rows.map((row) => {
          const deviation = row.deviationPp
          const barPos = toPct(deviation)
          const left = Math.min(centerPct, barPos)
          const width = Math.abs(barPos - centerPct)

          return (
            <div key={row.asset.id} className="grid grid-cols-[64px_1fr_150px] items-center gap-3">
              <span className="text-sm font-medium">{row.asset.id}</span>
              <div className="relative h-6 rounded" style={{ background: 'var(--color-active-surface)' }}>
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 rounded"
                  style={{ left: `${bandLeft}%`, width: `${bandWidth}%`, background: 'var(--color-border)', opacity: 0.7 }}
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-px"
                  style={{ left: `${centerPct}%`, background: 'var(--color-text-muted)' }}
                />
                <div
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 rounded-sm"
                  style={{ left: `${left}%`, width: `${Math.max(width, 0.5)}%`, background: 'var(--chart-series-1)' }}
                />
              </div>
              <div className="flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums">
                {row.isOutOfRange && (
                  <AlertTriangle size={14} aria-hidden="true" style={{ color: 'var(--color-status-error)' }} />
                )}
                <span style={{ color: row.isOutOfRange ? 'var(--color-status-error)' : 'var(--color-text)' }}>
                  {formatSignedPp(deviation)}pp
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex justify-between text-xs" style={{ color: 'var(--color-text-muted)' }}>
        <span>-{domainMax}pp</span>
        <span>Shaded band = within ±{DEVIATION_ALERT_THRESHOLD_PP}pp of target</span>
        <span>+{domainMax}pp</span>
      </div>
    </div>
  )
}
