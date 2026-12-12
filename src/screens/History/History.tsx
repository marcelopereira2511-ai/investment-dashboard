import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts'
import { History as HistoryIcon } from 'lucide-react'
import { ASSETS, DEMO_HISTORY, DEMO_DRIFT } from '../../lib/fixtures'
import { Card } from '../../components/Card'
import { formatEur } from '../../lib/format'
import { useDevState } from '../../lib/devStateContext'

// Distinct hues (not a monochrome ramp) — 7 near-identical slate lines were unreadable.
// See src/index.css for the --chart-categorical-* deltaE/contrast verification notes.
const SERIES_COLORS = [
  'var(--chart-categorical-1)',
  'var(--chart-categorical-2)',
  'var(--chart-categorical-3)',
  'var(--chart-categorical-4)',
  'var(--chart-categorical-5)',
  'var(--chart-categorical-6)',
  'var(--chart-categorical-7)',
]

function EmptyState() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 text-center" style={{ color: 'var(--color-text-muted)' }}>
      <HistoryIcon size={28} aria-hidden="true" />
      <p className="text-sm">History appears after the first monthly snapshots.</p>
    </div>
  )
}

export function History() {
  const { historyMode } = useDevState()
  const history = historyMode === 'empty' ? [] : DEMO_HISTORY
  const drift = historyMode === 'empty' ? [] : DEMO_DRIFT

  const driftData = drift.map((point) => ({
    month: point.month,
    ...point.deviationsByAsset,
  }))

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Card title="Portfolio Value Over Time">
        {history.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v: number) => formatEur(v)} width={90} />
                <Tooltip
                  formatter={(value) => formatEur(Number(value))}
                  contentStyle={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                />
                <Legend />
                <Line type="monotone" dataKey="totalValueEur" name="Portfolio Value" stroke="var(--chart-series-1)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="cumulativeContributionsEur" name="Cumulative Contributions" stroke="var(--chart-series-3)" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card title="Allocation Drift Over Time (deviation, pp vs target)">
        {drift.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={driftData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v: number) => `${v}pp`} width={50} />
                <ReferenceLine y={0} stroke="var(--color-text-muted)" />
                <Tooltip
                  formatter={(value) => `${Number(value).toFixed(2)}pp`}
                  contentStyle={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                />
                <Legend />
                {ASSETS.map((asset, i) => (
                  <Line
                    key={asset.id}
                    type="monotone"
                    dataKey={asset.id}
                    name={asset.id}
                    stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}
