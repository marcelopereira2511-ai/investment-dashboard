import type { Asset, AllocationRow, PositionSnapshot } from './types'

/** BUILD_PROMPT §7.1 — same threshold for every asset, deliberate choice. */
export const DEVIATION_ALERT_THRESHOLD_PP = 5.0

export function computeTotalValueEur(snapshots: PositionSnapshot[]): number {
  return snapshots.reduce((sum, s) => sum + s.valueEur, 0)
}

export function isOutOfRange(deviationPp: number): boolean {
  return Math.abs(deviationPp) > DEVIATION_ALERT_THRESHOLD_PP
}

export function buildAllocationRows(assets: Asset[], snapshots: PositionSnapshot[]): AllocationRow[] {
  const totalValueEur = computeTotalValueEur(snapshots)
  const valueByAsset = new Map(snapshots.map((s) => [s.assetId, s.valueEur]))

  return assets.map((asset) => {
    const valueEur = valueByAsset.get(asset.id) ?? 0
    const actualPct = totalValueEur === 0 ? 0 : (valueEur / totalValueEur) * 100
    const deviationPp = actualPct - asset.targetPct

    return {
      asset,
      valueEur,
      actualPct,
      deviationPp,
      isOutOfRange: isOutOfRange(deviationPp),
    }
  })
}
