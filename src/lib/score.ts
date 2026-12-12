import type { Domicile, EtfRawMetrics } from './types'

interface Band {
  /** Upper bound of this band. */
  max: number
  /** Whether `max` itself belongs to this band (true) or the next one (false). */
  inclusiveMax: boolean
  points: number
  label: string
}

/** BUILD_PROMPT §7.3 — lower bound inclusive, upper bound exclusive, except the top band. */
const TER_BANDS: Band[] = [
  { max: 0.15, inclusiveMax: false, points: 10, label: '< 0.15%' },
  { max: 0.25, inclusiveMax: false, points: 8, label: '0.15–0.25%' },
  { max: 0.35, inclusiveMax: false, points: 6, label: '0.25–0.35%' },
  { max: 0.5, inclusiveMax: true, points: 4, label: '0.35–0.50%' },
  { max: Infinity, inclusiveMax: true, points: 2, label: '> 0.50%' },
]

const TRACKING_DIFF_BANDS: Band[] = [
  { max: 0.05, inclusiveMax: false, points: 10, label: '< 0.05%' },
  { max: 0.15, inclusiveMax: false, points: 8, label: '0.05–0.15%' },
  { max: 0.3, inclusiveMax: false, points: 6, label: '0.15–0.30%' },
  { max: 0.5, inclusiveMax: true, points: 4, label: '0.30–0.50%' },
  { max: Infinity, inclusiveMax: true, points: 2, label: '> 0.50%' },
]

const DOMICILE_POINTS: Record<Domicile, { points: number; label: string }> = {
  IE_LU: { points: 10, label: 'Ireland/Luxembourg' },
  OTHER_EU: { points: 6, label: 'Other EU' },
  NON_EU: { points: 2, label: 'Non-EU' },
}

function scoreFromBands(value: number, bands: Band[]): { points: number; label: string } {
  for (const band of bands) {
    if (band.inclusiveMax ? value <= band.max : value < band.max) {
      return { points: band.points, label: band.label }
    }
  }
  const last = bands[bands.length - 1]
  return { points: last.points, label: last.label }
}

export interface ScoreDriver {
  key: 'ter' | 'trackingDiff' | 'domicile'
  weight: number
  points: number | null
  valueLabel: string
  bandLabel: string
}

export interface EtfScoreResult {
  score: number | null
  drivers: ScoreDriver[]
  excludedKeys: string[]
}

const BASE_WEIGHTS = { ter: 0.35, trackingDiff: 0.35, domicile: 0.3 }

/**
 * BUILD_PROMPT §7.3 — missing metrics are excluded and the remaining weights are
 * re-normalised (never treated as zero).
 */
export function computeEtfScore(metrics: EtfRawMetrics): EtfScoreResult {
  const raw: Array<{ key: ScoreDriver['key']; weight: number; result: { points: number; label: string } | null; valueLabel: string }> = [
    {
      key: 'ter',
      weight: BASE_WEIGHTS.ter,
      result: metrics.terPct === null ? null : scoreFromBands(metrics.terPct, TER_BANDS),
      valueLabel: metrics.terPct === null ? 'N/A' : `${metrics.terPct.toFixed(2)}%`,
    },
    {
      key: 'trackingDiff',
      weight: BASE_WEIGHTS.trackingDiff,
      result: metrics.trackingDiffPct === null ? null : scoreFromBands(Math.abs(metrics.trackingDiffPct), TRACKING_DIFF_BANDS),
      valueLabel: metrics.trackingDiffPct === null ? 'N/A' : `${metrics.trackingDiffPct >= 0 ? '+' : ''}${metrics.trackingDiffPct.toFixed(2)}%`,
    },
    {
      key: 'domicile',
      weight: BASE_WEIGHTS.domicile,
      result: metrics.domicile === null ? null : { points: DOMICILE_POINTS[metrics.domicile].points, label: DOMICILE_POINTS[metrics.domicile].label },
      valueLabel: metrics.domicile === null ? 'N/A' : DOMICILE_POINTS[metrics.domicile].label,
    },
  ]

  const present = raw.filter((r) => r.result !== null)
  const excludedKeys = raw.filter((r) => r.result === null).map((r) => r.key)
  const presentWeightSum = present.reduce((sum, r) => sum + r.weight, 0)

  const drivers: ScoreDriver[] = raw.map((r) => ({
    key: r.key,
    weight: r.weight,
    points: r.result?.points ?? null,
    valueLabel: r.valueLabel,
    bandLabel: r.result?.label ?? 'N/A — excluded from score',
  }))

  if (present.length === 0) {
    return { score: null, drivers, excludedKeys }
  }

  const score = present.reduce((sum, r) => sum + (r.result!.points * r.weight) / presentWeightSum, 0)

  return { score, drivers, excludedKeys }
}

const DRIVER_TITLES: Record<ScoreDriver['key'], string> = {
  ter: 'TER',
  trackingDiff: 'Tracking Diff',
  domicile: 'Domicile',
}

/** BUILD_PROMPT §7.4 — generated from the actual inputs, never hand-written. */
export function generateScoreExplanation(result: EtfScoreResult): string {
  const parts = result.drivers.map((d) => {
    if (d.points === null) return `${DRIVER_TITLES[d.key]} ${d.valueLabel} (excluded)`
    return `${DRIVER_TITLES[d.key]} ${d.valueLabel} (band ${d.bandLabel} → ${d.points})`
  })
  const scoreLabel = result.score === null ? 'N/A' : `${result.score.toFixed(1)} / 10`
  return `${parts.join(' · ')} · Weighted score ${scoreLabel}`
}
