import { useMemo, useState } from 'react'
import { ASSETS } from '../../lib/fixtures'
import type { AssetId } from '../../lib/types'
import { formatDateLisbon, formatPct } from '../../lib/format'
import { Card } from '../../components/Card'
import { SecurityFactors } from './SecurityFactors'

interface AllocationVersion {
  validFrom: string
  targets: Record<AssetId, number>
}

const INITIAL_TARGETS = Object.fromEntries(ASSETS.map((a) => [a.id, a.targetPct])) as Record<AssetId, number>

const INITIAL_VERSIONS: AllocationVersion[] = [{ validFrom: '2026-01-01', targets: INITIAL_TARGETS }]

export function TargetAllocation() {
  const [versions, setVersions] = useState<AllocationVersion[]>(INITIAL_VERSIONS)
  const current = versions[versions.length - 1]
  const [draft, setDraft] = useState<Record<AssetId, string>>(
    Object.fromEntries(Object.entries(current.targets).map(([k, v]) => [k, String(v)])) as Record<AssetId, string>,
  )

  const draftTotal = useMemo(
    () => Object.values(draft).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [draft],
  )
  const canSave = Math.abs(draftTotal - 100) < 1e-9

  function handleChange(assetId: AssetId, value: string) {
    setDraft((d) => ({ ...d, [assetId]: value }))
  }

  function handleSave() {
    if (!canSave) return
    const targets = Object.fromEntries(
      Object.entries(draft).map(([k, v]) => [k, Number(v) || 0]),
    ) as Record<AssetId, number>
    setVersions((v) => [...v, { validFrom: new Date().toISOString().slice(0, 10), targets }])
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
        Expected to be used rarely (roughly once a year, in January). Saving never overwrites history — it inserts a
        new versioned row per changed asset, dated today.
      </p>

      <Card>
        <p className="mb-4 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Current values valid from <span className="font-semibold">{formatDateLisbon(current.validFrom)}</span>
        </p>
        <table className="w-full text-left text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th className="py-2 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Asset</th>
              <th className="py-2 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Block</th>
              <th className="py-2 text-right text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>Target %</th>
            </tr>
          </thead>
          <tbody>
            {ASSETS.map((asset) => (
              <tr key={asset.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td className="py-3 font-medium">{asset.id} <span className="text-xs font-normal" style={{ color: 'var(--color-text-muted)' }}>({asset.name})</span></td>
                <td className="py-3" style={{ color: 'var(--color-text-muted)' }}>{asset.block}</td>
                <td className="py-3 text-right">
                  <input
                    type="number"
                    step="0.01"
                    value={draft[asset.id]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange(asset.id, e.target.value)}
                    className="w-24 rounded-sm border px-2 py-1 text-right tabular-nums focus-visible:outline-2"
                    style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', outlineColor: 'var(--color-ring)' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className="py-3" colSpan={2}>Running total</td>
              <td className="py-3 text-right tabular-nums" style={{ color: canSave ? 'var(--color-status-ok)' : 'var(--color-status-error)' }}>
                {formatPct(draftTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
        <div className="mt-4 flex items-center justify-end gap-3">
          {!canSave && (
            <span className="text-xs" style={{ color: 'var(--color-status-error)' }}>
              Total must equal exactly 100.00% to save.
            </span>
          )}
          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="rounded-md px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)', cursor: canSave ? 'pointer' : undefined }}
          >
            Save new version
          </button>
        </div>
      </Card>

      <Card title="Version history">
        <ul className="space-y-2 text-sm">
          {[...versions].reverse().map((v) => (
            <li key={v.validFrom} className="flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--color-border)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Valid from {formatDateLisbon(v.validFrom)}</span>
              <span className="font-mono text-xs">
                {Object.entries(v.targets).map(([id, pct]) => `${id} ${pct}%`).join(' · ')}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <SecurityFactors />
    </div>
  )
}
