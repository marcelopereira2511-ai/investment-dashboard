import { supabase } from './supabaseClient'
import type { DcaMethod } from './types'

/** First day of the current month, matching `dca_decisions.month`'s one-row-per-month key. */
export function currentMonthDate(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}

export interface DcaDecisionRecord {
  amountEur: number
  methodChosen: DcaMethod
  createdAt: string
}

export async function fetchDcaDecisionForMonth(month: string): Promise<DcaDecisionRecord | null> {
  const { data, error } = await supabase
    .from('dca_decisions')
    .select('amount_eur, method_chosen, created_at')
    .eq('month', month)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  return { amountEur: data.amount_eur, methodChosen: data.method_chosen as DcaMethod, createdAt: data.created_at }
}

/**
 * `created_at` is treated as "when this month's choice was last recorded", not a strict
 * immutable creation time — there's no separate `updated_at` column, and this is not an
 * append-only/versioned table like `target_allocations`. Changing the choice mid-month
 * overwrites the single row for that month.
 */
export async function saveDcaDecision(month: string, amountEur: number, methodChosen: DcaMethod): Promise<string> {
  const createdAt = new Date().toISOString()

  const { error } = await supabase
    .from('dca_decisions')
    .upsert({ month, amount_eur: amountEur, method_chosen: methodChosen, created_at: createdAt }, { onConflict: 'month' })

  if (error) throw error

  return createdAt
}
