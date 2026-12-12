export type AssetId = 'VWCE' | 'XAIX' | 'XDWH' | 'XDWS' | 'EIMI' | 'IGLN' | 'WSLV'

export type AssetBlock = 'Core' | 'Satellite' | 'Protection'

export interface Asset {
  id: AssetId
  name: string
  block: AssetBlock
  targetPct: number
  isScored: boolean
}

export interface PositionSnapshot {
  assetId: AssetId
  valueEur: number
}

export interface AllocationRow {
  asset: Asset
  valueEur: number
  actualPct: number
  deviationPp: number
  isOutOfRange: boolean
}

export type Domicile = 'IE_LU' | 'OTHER_EU' | 'NON_EU'

export interface EtfRawMetrics {
  terPct: number | null
  trackingDiffPct: number | null
  domicile: Domicile | null
  /** Null when nothing has ever been saved for this asset (BUILD_PROMPT §5.4). */
  reviewedAt: string | null
}

export interface EtfInfoMetric {
  label: string
  value: string | null
  reviewedAt: string
}

export interface EtfScorecardEntry {
  asset: Asset
  metrics: EtfRawMetrics
  infoMetrics: EtfInfoMetric[]
}

export type SyncState = 'ok' | 'stale' | 'error'

export interface SyncStatus {
  state: SyncState
  /** ISO datetime of the last statement covered by a successful sync. */
  lastStatementAt: string
  errorMessage?: string
}

export type DcaMethod = 'proportional' | 'rebalance'

export interface DcaRow {
  asset: Asset
  proportionalEur: number
  rebalanceEur: number
}

export interface MonthlyChange {
  netContributionsEur: number
  marketChangeEur: number
}

export interface HistoryPoint {
  month: string
  totalValueEur: number
  cumulativeContributionsEur: number
}

export interface DriftPoint {
  month: string
  deviationsByAsset: Partial<Record<AssetId, number>>
}
