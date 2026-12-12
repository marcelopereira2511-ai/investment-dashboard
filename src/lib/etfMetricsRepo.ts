import { supabase } from './supabaseClient'
import type { AssetId, Domicile, EtfRawMetrics } from './types'

const METRIC_KEYS = {
  ter: 'ter_pct',
  trackingDiff: 'tracking_diff_pct',
  domicile: 'domicile',
} as const

interface EtfMetricRow {
  asset_id: string
  metric_key: string
  value_numeric: number | null
  value_text: string | null
  reviewed_at: string
}

function emptyMetrics(): EtfRawMetrics {
  return { terPct: null, trackingDiffPct: null, domicile: null, reviewedAt: null }
}

/**
 * Real data only — an asset with no rows yet in `etf_metrics` comes back with every field
 * null (BUILD_PROMPT: "anything not yet entered ... excluded from score, not defaulted to
 * 0"), never a fixture/demo fallback.
 */
export async function fetchEtfMetrics(assetIds: AssetId[]): Promise<Record<AssetId, EtfRawMetrics>> {
  const result = Object.fromEntries(assetIds.map((id) => [id, emptyMetrics()])) as Record<AssetId, EtfRawMetrics>

  const { data, error } = await supabase
    .from('etf_metrics')
    .select('asset_id, metric_key, value_numeric, value_text, reviewed_at')
    .in('asset_id', assetIds)

  if (error) throw error

  for (const row of (data ?? []) as EtfMetricRow[]) {
    const entry = result[row.asset_id as AssetId]
    if (!entry) continue

    if (row.metric_key === METRIC_KEYS.ter) entry.terPct = row.value_numeric
    else if (row.metric_key === METRIC_KEYS.trackingDiff) entry.trackingDiffPct = row.value_numeric
    else if (row.metric_key === METRIC_KEYS.domicile) entry.domicile = row.value_text as Domicile | null

    if (!entry.reviewedAt || row.reviewed_at > entry.reviewedAt) {
      entry.reviewedAt = row.reviewed_at
    }
  }

  return result
}

/** Upserts all three scored metrics together — the form always submits them as one review. */
export async function saveEtfMetrics(assetId: AssetId, metrics: Omit<EtfRawMetrics, 'reviewedAt'>): Promise<string> {
  const reviewedAt = new Date().toISOString().slice(0, 10)

  const rows = [
    { asset_id: assetId, metric_key: METRIC_KEYS.ter, value_numeric: metrics.terPct, value_text: null, reviewed_at: reviewedAt },
    {
      asset_id: assetId,
      metric_key: METRIC_KEYS.trackingDiff,
      value_numeric: metrics.trackingDiffPct,
      value_text: null,
      reviewed_at: reviewedAt,
    },
    { asset_id: assetId, metric_key: METRIC_KEYS.domicile, value_numeric: null, value_text: metrics.domicile, reviewed_at: reviewedAt },
  ]

  const { error } = await supabase.from('etf_metrics').upsert(rows, { onConflict: 'asset_id,metric_key' })
  if (error) throw error

  return reviewedAt
}
