import { useState } from 'react'
import type { Domicile, EtfRawMetrics } from '../../lib/types'

interface MetricsFormProps {
  initial: EtfRawMetrics
  saving: boolean
  onSave: (metrics: Omit<EtfRawMetrics, 'reviewedAt'>) => void
  onCancel: () => void
}

const DOMICILE_OPTIONS: Array<{ value: Domicile; label: string }> = [
  { value: 'IE_LU', label: 'Ireland / Luxembourg' },
  { value: 'OTHER_EU', label: 'Other EU' },
  { value: 'NON_EU', label: 'Non-EU' },
]

export function MetricsForm({ initial, saving, onSave, onCancel }: MetricsFormProps) {
  const [terPct, setTerPct] = useState(initial.terPct !== null ? String(initial.terPct) : '')
  const [trackingDiffPct, setTrackingDiffPct] = useState(
    initial.trackingDiffPct !== null ? String(initial.trackingDiffPct) : '',
  )
  const [domicile, setDomicile] = useState<Domicile | ''>(initial.domicile ?? '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      terPct: terPct === '' ? null : Number(terPct),
      trackingDiffPct: trackingDiffPct === '' ? null : Number(trackingDiffPct),
      domicile: domicile === '' ? null : domicile,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-md border p-4 text-sm" style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>TER (%)</span>
          <input
            type="number"
            step="0.01"
            value={terPct}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTerPct(e.target.value)}
            className="w-full rounded-sm border px-3 py-2 tabular-nums focus-visible:outline-2"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)', outlineColor: 'var(--color-ring)' }}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Tracking Difference (%)</span>
          <input
            type="number"
            step="0.01"
            value={trackingDiffPct}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTrackingDiffPct(e.target.value)}
            className="w-full rounded-sm border px-3 py-2 tabular-nums focus-visible:outline-2"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)', outlineColor: 'var(--color-ring)' }}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Domicile</span>
        <select
          value={domicile}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setDomicile(e.target.value as Domicile | '')}
          className="w-full rounded-sm border px-3 py-2 focus-visible:outline-2"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)', outlineColor: 'var(--color-ring)' }}
        >
          <option value="">— Not set —</option>
          {DOMICILE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
          style={{ borderColor: 'var(--color-border)' }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)' }}
        >
          {saving ? 'Saving…' : 'Save review'}
        </button>
      </div>
    </form>
  )
}
