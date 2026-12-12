/**
 * DEMO FIXTURES ONLY.
 *
 * These are placeholder values for UI/design-system development — there is no backend yet
 * (Milestone 1+ in BUILD_PROMPT.md). None of these numbers are real portfolio data and none
 * of them may ever be copied into seeds, migrations, or test fixtures for the real app
 * (BUILD_PROMPT rule 2.5 — "No fake data in production").
 */
import type {
  Asset,
  PositionSnapshot,
  EtfInfoMetric,
  SyncStatus,
  HistoryPoint,
  DriftPoint,
  MonthlyChange,
} from './types'

// Bitcoin removed from v1 entirely (BUILD_PROMPT §5.3, 2026-09-25) — not "unsynced", gone.
// VWCE absorbs its 5pp so the 7 assets still sum to exactly 100.00.
export const ASSETS: Asset[] = [
  { id: 'VWCE', name: 'FTSE All-World (Acc)', block: 'Core', targetPct: 65.0, isScored: true },
  { id: 'XAIX', name: 'AI & Big Data', block: 'Satellite', targetPct: 6.25, isScored: true },
  { id: 'XDWH', name: 'MSCI World Health Care', block: 'Satellite', targetPct: 6.25, isScored: true },
  { id: 'XDWS', name: 'MSCI World Consumer Staples', block: 'Satellite', targetPct: 6.25, isScored: true },
  { id: 'EIMI', name: 'MSCI EM IMI', block: 'Satellite', targetPct: 6.25, isScored: true },
  { id: 'IGLN', name: 'Physical Gold', block: 'Protection', targetPct: 6.0, isScored: false },
  { id: 'WSLV', name: 'Physical Silver', block: 'Protection', targetPct: 4.0, isScored: false },
]

// Demo values sum to 100,000 EUR across all 7 assets, with EIMI deliberately pushed past
// the +5pp alert threshold so the alert state is visible in the demo.
export const DEMO_POSITION_SNAPSHOTS: PositionSnapshot[] = [
  { assetId: 'VWCE', valueEur: 52000 },
  { assetId: 'XAIX', valueEur: 8125 },
  { assetId: 'XDWH', valueEur: 6125 },
  { assetId: 'XDWS', valueEur: 6375 },
  { assetId: 'EIMI', valueEur: 12125 },
  { assetId: 'IGLN', valueEur: 8000 },
  { assetId: 'WSLV', valueEur: 7250 },
]

export const DEMO_MONTHLY_CHANGE: MonthlyChange = {
  netContributionsEur: 1000,
  marketChangeEur: 1450,
}

export const DEMO_SYNC_STATUS: SyncStatus = {
  state: 'ok',
  lastStatementAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
}

export const DEMO_ETF_INFO_METRICS: Record<string, EtfInfoMetric[]> = {
  VWCE: [
    { label: 'Fund Size', value: '€11.2B', reviewedAt: '2026-09-01' },
    { label: 'Std Dev (3Y)', value: '14.2%', reviewedAt: '2026-09-01' },
    { label: 'Sharpe Ratio', value: '0.78', reviewedAt: '2026-09-01' },
    { label: 'Alpha', value: null, reviewedAt: '2026-09-01' },
    { label: 'Beta', value: '1.01', reviewedAt: '2026-09-01' },
  ],
  XAIX: [
    { label: 'Fund Size', value: '€2.1B', reviewedAt: '2026-08-15' },
    { label: 'Std Dev (3Y)', value: '22.4%', reviewedAt: '2026-08-15' },
    { label: 'Sharpe Ratio', value: '0.55', reviewedAt: '2026-08-15' },
    { label: 'ROE', value: null, reviewedAt: '2026-08-15' },
  ],
  XDWH: [
    { label: 'Fund Size', value: '€1.8B', reviewedAt: '2026-09-01' },
    { label: 'Std Dev (3Y)', value: '12.8%', reviewedAt: '2026-09-01' },
    { label: 'Sharpe Ratio', value: '0.82', reviewedAt: '2026-09-01' },
  ],
  XDWS: [
    { label: 'Fund Size', value: '€1.5B', reviewedAt: '2026-09-01' },
    { label: 'Std Dev (3Y)', value: '10.9%', reviewedAt: '2026-09-01' },
    { label: 'Sharpe Ratio', value: '0.71', reviewedAt: '2026-09-01' },
  ],
  EIMI: [
    { label: 'Fund Size', value: '€3.4B', reviewedAt: '2026-08-20' },
    { label: 'Std Dev (3Y)', value: '17.6%', reviewedAt: '2026-08-20' },
    { label: 'Sharpe Ratio', value: '0.44', reviewedAt: '2026-08-20' },
  ],
}

export const DEMO_HISTORY: HistoryPoint[] = [
  { month: 'Apr', totalValueEur: 91000, cumulativeContributionsEur: 84000 },
  { month: 'May', totalValueEur: 93500, cumulativeContributionsEur: 85000 },
  { month: 'Jun', totalValueEur: 95200, cumulativeContributionsEur: 86000 },
  { month: 'Jul', totalValueEur: 94000, cumulativeContributionsEur: 87000 },
  { month: 'Aug', totalValueEur: 97550, cumulativeContributionsEur: 88000 },
  { month: 'Sep', totalValueEur: 100000, cumulativeContributionsEur: 89000 },
]

export const DEMO_DRIFT: DriftPoint[] = [
  { month: 'Apr', deviationsByAsset: { VWCE: -3.1, XAIX: 0.4, XDWH: -0.6, XDWS: 0.2, EIMI: 3.8, IGLN: 1.1, WSLV: 2.0 } },
  { month: 'May', deviationsByAsset: { VWCE: -4.4, XAIX: 0.9, XDWH: -0.4, XDWS: 0.1, EIMI: 4.6, IGLN: 1.4, WSLV: 2.3 } },
  { month: 'Jun', deviationsByAsset: { VWCE: -5.2, XAIX: 1.2, XDWH: -0.2, XDWS: 0.0, EIMI: 5.0, IGLN: 1.6, WSLV: 2.6 } },
  { month: 'Jul', deviationsByAsset: { VWCE: -6.6, XAIX: 1.5, XDWH: -0.1, XDWS: 0.1, EIMI: 5.3, IGLN: 1.8, WSLV: 2.9 } },
  { month: 'Aug', deviationsByAsset: { VWCE: -7.3, XAIX: 1.7, XDWH: -0.1, XDWS: 0.1, EIMI: 5.6, IGLN: 1.9, WSLV: 3.1 } },
  { month: 'Sep', deviationsByAsset: { VWCE: -8.0, XAIX: 1.875, XDWH: -0.125, XDWS: 0.125, EIMI: 5.875, IGLN: 2.0, WSLV: 3.25 } },
]
