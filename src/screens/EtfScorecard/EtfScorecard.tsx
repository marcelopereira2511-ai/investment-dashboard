import { useEffect, useState } from 'react'
import { ASSETS, DEMO_ETF_INFO_METRICS } from '../../lib/fixtures'
import type { AssetId, EtfRawMetrics } from '../../lib/types'
import { fetchEtfMetrics } from '../../lib/etfMetricsRepo'
import { ScoreCard } from './ScoreCard'

const SCORED_ASSETS = ASSETS.filter((a) => a.isScored)

export function EtfScorecard() {
  const [metricsByAsset, setMetricsByAsset] = useState<Record<AssetId, EtfRawMetrics> | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchEtfMetrics(SCORED_ASSETS.map((a) => a.id))
      .then((result) => {
        if (!cancelled) setMetricsByAsset(result)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        console.error('[EtfScorecard] failed to load metrics', err)
        setError(err instanceof Error ? err.message : 'Failed to load ETF metrics.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
        Evaluating ETFs based on qualitative and quantitative metrics. Non-ETF assets (Gold, Silver) are excluded
        from scoring.
      </p>

      {error && (
        <p role="alert" className="text-sm" style={{ color: 'var(--color-status-error)' }}>
          {error}
        </p>
      )}

      {!metricsByAsset ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Loading metrics…
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {SCORED_ASSETS.map((asset) => (
            <ScoreCard
              key={asset.id}
              entry={{ asset, metrics: metricsByAsset[asset.id], infoMetrics: DEMO_ETF_INFO_METRICS[asset.id] ?? [] }}
              onSaved={(next) =>
                setMetricsByAsset((prev) => (prev ? { ...prev, [asset.id]: next } : prev))
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
