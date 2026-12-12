import { useState } from 'react'
import { ClipboardCheck, Info as InfoIcon, Pencil } from 'lucide-react'
import type { EtfScorecardEntry, EtfRawMetrics } from '../../lib/types'
import { computeEtfScore, generateScoreExplanation } from '../../lib/score'
import { formatDateLisbon } from '../../lib/format'
import { saveEtfMetrics } from '../../lib/etfMetricsRepo'
import { Card } from '../../components/Card'
import { ScoreExplanationPopover } from './ScoreExplanationPopover'
import { MetricsForm } from './MetricsForm'

const DRIVER_LABEL: Record<string, string> = { ter: 'TER', trackingDiff: 'Tracking Diff', domicile: 'Domicile' }

interface ScoreCardProps {
  entry: EtfScorecardEntry
  onSaved: (metrics: EtfRawMetrics) => void
}

export function ScoreCard({ entry, onSaved }: ScoreCardProps) {
  const { metrics } = entry
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [hasSaved, setHasSaved] = useState(false)

  const result = computeEtfScore(metrics)
  const explanation = generateScoreExplanation(result)
  const reviewedLabel = metrics.reviewedAt ? formatDateLisbon(metrics.reviewedAt) : 'never'

  async function handleSave(next: Omit<EtfRawMetrics, 'reviewedAt'>) {
    setSaving(true)
    setSaveError(null)
    try {
      const reviewedAt = await saveEtfMetrics(entry.asset.id, next)
      onSaved({ ...next, reviewedAt })
      setEditing(false)
      setHasSaved(true)
    } catch (err) {
      console.error('[ScoreCard] failed to save metrics', err)
      setSaveError(err instanceof Error ? err.message : 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold">{entry.asset.id}</h3>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{entry.asset.name}</p>
        </div>
        <div
          className="flex flex-col items-center rounded-md px-3 py-1 leading-tight font-bold"
          style={{ background: 'var(--color-text)', color: 'var(--color-text-inverted)' }}
        >
          <span className="text-lg tabular-nums">{result.score === null ? 'N/A' : result.score.toFixed(1)}</span>
          <span className="text-[10px] font-normal tracking-wide uppercase opacity-80">Score</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>
              <ClipboardCheck size={14} aria-hidden="true" /> Scored Drivers
            </h4>
            <ScoreExplanationPopover />
          </div>
          {result.drivers.map((d) => (
            <div key={d.key} className="mb-2 flex items-end justify-between border-b pb-2" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{DRIVER_LABEL[d.key]}</p>
                <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>Rev: {reviewedLabel}</p>
              </div>
              <span className="text-sm font-semibold tabular-nums">{d.valueLabel}</span>
            </div>
          ))}
          <p className="mt-4 rounded p-3 text-sm italic" style={{ background: 'var(--color-bg)', color: 'var(--color-text-muted)' }}>
            {explanation}
          </p>

          {editing ? (
            <div className="mt-4">
              <MetricsForm
                initial={metrics}
                saving={saving}
                onCancel={() => setEditing(false)}
                onSave={handleSave}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="mt-4 flex cursor-pointer items-center gap-1.5 text-xs font-semibold"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <Pencil size={12} aria-hidden="true" /> Edit / review metrics
            </button>
          )}
          {saveError && (
            <p role="alert" className="mt-2 text-xs" style={{ color: 'var(--color-status-error)' }}>
              {saveError}
            </p>
          )}
          {hasSaved && !saveError && (
            <p className="mt-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Saved — recorded {reviewedLabel}.
            </p>
          )}
        </div>

        <div>
          <h4 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>
            <InfoIcon size={14} aria-hidden="true" /> Informational
          </h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {entry.infoMetrics.map((m) => (
              <div key={m.label} className="flex flex-col">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {m.label} <span className="opacity-60">({formatDateLisbon(m.reviewedAt)})</span>
                </span>
                <span
                  className="text-sm font-medium tabular-nums"
                  style={{ color: m.value === null ? 'var(--color-text-muted)' : 'var(--color-text)', fontStyle: m.value === null ? 'italic' : 'normal' }}
                >
                  {m.value ?? 'N/A'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
