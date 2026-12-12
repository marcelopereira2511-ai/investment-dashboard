import type { SyncState } from './types'

/** BUILD_PROMPT §7.6 — more than 2 business days old, weekends must not trigger it every Monday. */
export const STALE_THRESHOLD_BUSINESS_DAYS = 2

function isWeekend(date: Date): boolean {
  const day = date.getUTCDay()
  return day === 0 || day === 6
}

/** Business days strictly after `from` up to and including `to` (date-only, UTC). */
export function countBusinessDaysBetween(from: Date, to: Date): number {
  const cursor = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()))
  const end = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()))
  let count = 0
  while (cursor < end) {
    cursor.setUTCDate(cursor.getUTCDate() + 1)
    if (!isWeekend(cursor)) count++
  }
  return count
}

export interface DeriveSyncStateInput {
  lastStatementAt: string
  lastRunFailed: boolean
  now: Date
}

/** Error (last run failed) takes priority over staleness — BUILD_PROMPT §7.6. */
export function deriveSyncState({ lastStatementAt, lastRunFailed, now }: DeriveSyncStateInput): SyncState {
  if (lastRunFailed) return 'error'
  const businessDaysElapsed = countBusinessDaysBetween(new Date(lastStatementAt), now)
  return businessDaysElapsed > STALE_THRESHOLD_BUSINESS_DAYS ? 'stale' : 'ok'
}
