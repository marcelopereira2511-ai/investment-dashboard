import { describe, expect, it } from 'vitest'
import { buildDcaRows } from './dca'
import type { Asset, AllocationRow } from './types'

// Real target allocation (BUILD_PROMPT §3, post-Bitcoin-removal) — sums to exactly 100.
const TARGETS: Record<string, number> = {
  VWCE: 65.0,
  XAIX: 6.25,
  XDWH: 6.25,
  XDWS: 6.25,
  EIMI: 6.25,
  IGLN: 6.0,
  WSLV: 4.0,
}

function makeAsset(id: string): Asset {
  return { id: id as Asset['id'], name: id, block: 'Core', targetPct: TARGETS[id], isScored: false }
}

/** Builds AllocationRows from {id: actualPct} — caller is responsible for actualPct summing to 100. */
function rowsFrom(actualByAsset: Record<string, number>): AllocationRow[] {
  return Object.entries(TARGETS).map(([id, targetPct]) => {
    const actualPct = actualByAsset[id]
    return {
      asset: makeAsset(id),
      valueEur: actualPct * 1000, // arbitrary, unused by buildDcaRows
      actualPct,
      deviationPp: actualPct - targetPct,
      isOutOfRange: Math.abs(actualPct - targetPct) > 5,
    }
  })
}

function sumRebalance(rows: ReturnType<typeof buildDcaRows>): number {
  return rows.reduce((sum, r) => sum + r.rebalanceEur, 0)
}

describe('buildDcaRows', () => {
  const AMOUNT = 1000

  it('sums to the input amount when every asset is exactly at target', () => {
    const rows = rowsFrom(TARGETS)
    const result = buildDcaRows(AMOUNT, rows)
    expect(sumRebalance(result)).toBeCloseTo(AMOUNT, 2)
    // All gaps are 0, so rebalance must equal proportional for every row.
    result.forEach((r) => expect(r.rebalanceEur).toBeCloseTo(r.proportionalEur, 6))
  })

  it('sums to the input amount when one asset is far above target', () => {
    // VWCE overweight at 90% (target 65%); the rest share the remaining 10pp proportionally.
    const others = ['XAIX', 'XDWH', 'XDWS', 'EIMI', 'IGLN', 'WSLV']
    const othersTargetSum = others.reduce((s, id) => s + TARGETS[id], 0)
    const scale = 10 / othersTargetSum
    const actual: Record<string, number> = { VWCE: 90 }
    others.forEach((id) => (actual[id] = TARGETS[id] * scale))

    const rows = rowsFrom(actual)
    const result = buildDcaRows(AMOUNT, rows)
    expect(sumRebalance(result)).toBeCloseTo(AMOUNT, 2)

    // The overweight asset is at/above target: it must receive exactly €0, not a share.
    const vwce = result.find((r) => r.asset.id === 'VWCE')!
    expect(vwce.rebalanceEur).toBeCloseTo(0, 6)
    // Never proposes selling — no row can be negative.
    result.forEach((r) => expect(r.rebalanceEur).toBeGreaterThanOrEqual(0))
  })

  it('sums to the input amount when one asset is far below target', () => {
    // VWCE underweight at 20% (target 65%, gap 45pp); the rest share the remaining 80pp.
    const others = ['XAIX', 'XDWH', 'XDWS', 'EIMI', 'IGLN', 'WSLV']
    const othersTargetSum = others.reduce((s, id) => s + TARGETS[id], 0)
    const scale = 80 / othersTargetSum
    const actual: Record<string, number> = { VWCE: 20 }
    others.forEach((id) => (actual[id] = TARGETS[id] * scale))

    const rows = rowsFrom(actual)
    const result = buildDcaRows(AMOUNT, rows)
    expect(sumRebalance(result)).toBeCloseTo(AMOUNT, 2)

    // The most underweight asset should receive the largest share of new money.
    const vwce = result.find((r) => r.asset.id === 'VWCE')!
    const maxOther = Math.max(...result.filter((r) => r.asset.id !== 'VWCE').map((r) => r.rebalanceEur))
    expect(vwce.rebalanceEur).toBeGreaterThan(maxOther)
    result.forEach((r) => expect(r.rebalanceEur).toBeGreaterThanOrEqual(0))
  })

  it('sums to the input amount with a mixed over/under/at-target scenario', () => {
    // VWCE far under, XAIX far over, everyone else exactly at target, still summing to 100.
    const actual = { ...TARGETS, VWCE: 50, XAIX: 21.25 } // moved 15pp from VWCE to XAIX
    const rows = rowsFrom(actual)
    const result = buildDcaRows(AMOUNT, rows)
    expect(sumRebalance(result)).toBeCloseTo(AMOUNT, 2)

    const xaix = result.find((r) => r.asset.id === 'XAIX')!
    expect(xaix.rebalanceEur).toBeCloseTo(0, 6) // overweight, gets nothing
    result.forEach((r) => expect(r.rebalanceEur).toBeGreaterThanOrEqual(0))
  })

  it('sums to the input amount for arbitrary amounts, not just €1000', () => {
    for (const amount of [0, 1, 10.5, 250, 3333.33]) {
      const rows = rowsFrom(TARGETS)
      const result = buildDcaRows(amount, rows)
      expect(sumRebalance(result)).toBeCloseTo(amount, 2)
    }
  })
})
