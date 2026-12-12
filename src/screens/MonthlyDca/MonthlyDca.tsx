import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Info } from 'lucide-react'
import { ASSETS, DEMO_POSITION_SNAPSHOTS } from '../../lib/fixtures'
import { buildAllocationRows } from '../../lib/allocation'
import { buildDcaRows } from '../../lib/dca'
import { formatEur, formatPct, formatDateTimeLisbon } from '../../lib/format'
import type { DcaMethod } from '../../lib/types'
import {
  currentMonthDate,
  fetchDcaDecisionForMonth,
  saveDcaDecision,
  type DcaDecisionRecord,
} from '../../lib/dcaDecisionsRepo'

const METHOD_LABEL: Record<DcaMethod, string> = { proportional: 'Proportional', rebalance: 'Rebalance' }

export function MonthlyDca() {
  const month = useMemo(() => currentMonthDate(), [])
  const [amount, setAmount] = useState(1000)
  const [saved, setSaved] = useState<DcaDecisionRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingMethod, setPendingMethod] = useState<DcaMethod | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchDcaDecisionForMonth(month)
      .then((record) => {
        if (cancelled) return
        setSaved(record)
        if (record) setAmount(record.amountEur)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        console.error('[MonthlyDca] failed to load saved decision', err)
        setLoadError(err instanceof Error ? err.message : 'Failed to load saved decision.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [month])

  const rows = useMemo(() => buildAllocationRows(ASSETS, DEMO_POSITION_SNAPSHOTS), [])
  const dcaRows = useMemo(() => buildDcaRows(amount, rows), [amount, rows])

  const totalProportional = dcaRows.reduce((sum, r) => sum + r.proportionalEur, 0)
  const totalRebalance = dcaRows.reduce((sum, r) => sum + r.rebalanceEur, 0)

  function isSaved(method: DcaMethod) {
    return saved !== null && saved.methodChosen === method && saved.amountEur === amount
  }

  async function commit(method: DcaMethod) {
    setSaving(true)
    setSaveError(null)
    try {
      const createdAt = await saveDcaDecision(month, amount, method)
      setSaved({ amountEur: amount, methodChosen: method, createdAt })
      setPendingMethod(null)
    } catch (err) {
      console.error('[MonthlyDca] failed to save decision', err)
      setSaveError(err instanceof Error ? err.message : 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  function handleClick(method: DcaMethod) {
    if (isSaved(method)) return
    if (saved === null) {
      commit(method)
      return
    }
    // A saved decision already exists for this month and this would replace it — confirm first.
    setPendingMethod(method)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div
        className="flex gap-3 rounded-lg border p-4 text-sm"
        style={{ background: 'var(--color-active-surface)', borderColor: 'var(--color-border)' }}
      >
        <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
        <div>
          <h4 className="font-semibold">Manual execution required</h4>
          <p className="mt-1" style={{ color: 'var(--color-text-muted)' }}>
            This tool calculates theoretical targets. Orders must be placed manually in the broker application. No
            buy/sell operations are supported or implied here.
          </p>
        </div>
      </div>

      <div
        className="flex items-center justify-between rounded-lg border p-6"
        style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
      >
        <div>
          <label htmlFor="dca-amount" className="mb-1 block text-sm font-semibold">
            Monthly Investment Amount (€)
          </label>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Enter your planned contribution to see the split.
          </p>
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-medium" style={{ color: 'var(--color-text-muted)' }}>
            €
          </span>
          <input
            id="dca-amount"
            type="number"
            min={0}
            step={10}
            value={amount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(Number(e.target.value) || 0)}
            className="w-48 rounded-md border py-2 pr-4 pl-8 text-right text-lg font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', outlineColor: 'var(--color-ring)' }}
          />
        </div>
      </div>

      <div
        className="overflow-hidden rounded-lg border"
        style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
      >
        <table className="w-full text-left text-sm">
          <thead style={{ background: 'var(--color-bg)' }}>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th scope="col" className="px-6 py-4 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Asset</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Target %</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Proportional (€)</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Rebalance (€)</th>
            </tr>
          </thead>
          <tbody>
            {dcaRows.map((row) => (
              <tr key={row.asset.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td className="px-6 py-4 font-medium whitespace-nowrap">{row.asset.id}</td>
                <td className="px-6 py-4 text-right tabular-nums whitespace-nowrap">{formatPct(row.asset.targetPct)}</td>
                <td className="px-6 py-4 text-right font-semibold tabular-nums whitespace-nowrap">{formatEur(row.proportionalEur)}</td>
                <td className="px-6 py-4 text-right font-semibold tabular-nums whitespace-nowrap">{formatEur(row.rebalanceEur)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot style={{ background: 'var(--color-bg)', borderTop: '1px solid var(--color-border)' }}>
            <tr className="font-semibold">
              <td className="px-6 py-4">Total</td>
              <td className="px-6 py-4 text-right tabular-nums">100.00%</td>
              <td className="px-6 py-4 text-right tabular-nums">{formatEur(totalProportional)}</td>
              <td className="px-6 py-4 text-right tabular-nums">{formatEur(totalRebalance)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          {(['proportional', 'rebalance'] as const).map((method) => (
            <button
              key={method}
              type="button"
              disabled={saving || loading}
              onClick={() => handleClick(method)}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              style={{
                borderColor: isSaved(method) ? 'var(--color-text)' : 'var(--color-border)',
                background: isSaved(method) ? 'var(--color-text)' : 'transparent',
                color: isSaved(method) ? 'var(--color-text-inverted)' : 'var(--color-text)',
                outlineColor: 'var(--color-ring)',
              }}
            >
              {isSaved(method) && <CheckCircle2 size={14} aria-hidden="true" />}
              Use {METHOD_LABEL[method]} for this month
            </button>
          ))}
        </div>

        {loading && (
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Checking for a saved choice this month…
          </p>
        )}
        {loadError && (
          <p role="alert" className="text-sm" style={{ color: 'var(--color-status-error)' }}>
            {loadError}
          </p>
        )}

        {pendingMethod && saved && (
          <div
            className="flex flex-wrap items-center gap-3 rounded-md border p-3 text-sm"
            style={{ borderColor: 'var(--color-status-warn)', background: 'var(--color-active-surface)' }}
          >
            <span>
              Replace saved choice — <strong>{METHOD_LABEL[saved.methodChosen]}</strong> ({formatEur(saved.amountEur)}) →{' '}
              <strong>{METHOD_LABEL[pendingMethod]}</strong> ({formatEur(amount)})?
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={() => commit(pendingMethod)}
              className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold"
              style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)' }}
            >
              {saving ? 'Saving…' : 'Confirm'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setPendingMethod(null)}
              className="cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium"
              style={{ borderColor: 'var(--color-border)' }}
            >
              Cancel
            </button>
          </div>
        )}

        {saveError && (
          <p role="alert" className="text-sm" style={{ color: 'var(--color-status-error)' }}>
            {saveError}
          </p>
        )}

        {saved && !pendingMethod && (
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Saved — {METHOD_LABEL[saved.methodChosen]} for {formatEur(saved.amountEur)}, recorded{' '}
            {formatDateTimeLisbon(saved.createdAt)}.
          </p>
        )}
      </div>
    </div>
  )
}
