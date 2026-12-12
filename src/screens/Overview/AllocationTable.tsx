import { AlertTriangle } from 'lucide-react'
import type { AllocationRow } from '../../lib/types'
import { formatEur, formatPct, formatSignedPp } from '../../lib/format'

interface AllocationTableProps {
  rows: AllocationRow[]
}

export function AllocationTable({ rows }: AllocationTableProps) {
  const totalTarget = rows.reduce((sum, r) => sum + r.asset.targetPct, 0)
  const totalActual = rows.reduce((sum, r) => sum + r.actualPct, 0)
  const totalValue = rows.reduce((sum, r) => sum + r.valueEur, 0)

  return (
    <div className="rounded-lg border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead style={{ background: 'var(--color-bg)' }}>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th scope="col" className="px-6 py-4 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Asset</th>
              <th scope="col" className="px-6 py-4 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Block</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Target %</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Actual %</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Dev (pp)</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Value (€)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.asset.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td className="px-6 py-4 font-medium whitespace-nowrap">
                  {row.asset.id} <span className="ml-1 text-xs font-normal" style={{ color: 'var(--color-text-muted)' }}>({row.asset.name})</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{row.asset.block}</td>
                <td className="px-6 py-4 text-right tabular-nums whitespace-nowrap">{formatPct(row.asset.targetPct)}</td>
                <td className="px-6 py-4 text-right tabular-nums whitespace-nowrap">{formatPct(row.actualPct)}</td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  {row.isOutOfRange ? (
                    <span className="inline-flex items-center justify-end gap-1.5 font-semibold tabular-nums" style={{ color: 'var(--color-status-error)' }}>
                      <AlertTriangle size={14} aria-hidden="true" />
                      {formatSignedPp(row.deviationPp)} — Outside ±5pp range
                    </span>
                  ) : (
                    <span className="tabular-nums">{formatSignedPp(row.deviationPp)}</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right font-medium tabular-nums whitespace-nowrap">{formatEur(row.valueEur)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot style={{ background: 'var(--color-bg)', borderTop: '1px solid var(--color-border)' }}>
            <tr className="font-semibold">
              <td className="px-6 py-4">Total</td>
              <td className="px-6 py-4">—</td>
              <td className="px-6 py-4 text-right tabular-nums">{formatPct(totalTarget)}</td>
              <td className="px-6 py-4 text-right tabular-nums">{formatPct(totalActual)}</td>
              <td className="px-6 py-4 text-right tabular-nums">—</td>
              <td className="px-6 py-4 text-right tabular-nums">{formatEur(totalValue)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
