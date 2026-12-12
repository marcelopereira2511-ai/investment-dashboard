import type { AllocationRow, DcaRow } from './types'

/** BUILD_PROMPT §7.2 — proportional to target%, independent of current drift. */
export function proportionalEur(amountEur: number, targetPct: number): number {
  return amountEur * (targetPct / 100)
}

/**
 * BUILD_PROMPT §7.2 — rebalance-with-new-money.
 * Only ever adds to underweight assets; never proposes selling. `sum(rebalanceEur)` across
 * all rows always equals `amountEur`, by construction: either every gap is 0 and the
 * rebalance column equals the proportional column (which sums to amountEur because target
 * percentages sum to 100), or the gaps are distributed proportionally so they sum to
 * amountEur exactly — see src/lib/dca.test.ts.
 */
export function buildDcaRows(amountEur: number, rows: AllocationRow[]): DcaRow[] {
  const gaps = rows.map((row) => Math.max(0, row.asset.targetPct - row.actualPct))
  const totalGap = gaps.reduce((sum, g) => sum + g, 0)

  return rows.map((row, i) => {
    const proportional = proportionalEur(amountEur, row.asset.targetPct)
    const rebalance = totalGap === 0 ? proportional : amountEur * (gaps[i] / totalGap)
    return { asset: row.asset, proportionalEur: proportional, rebalanceEur: rebalance }
  })
}
