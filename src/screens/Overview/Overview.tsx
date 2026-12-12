import { TrendingUp, TrendingDown } from 'lucide-react'
import { ASSETS, DEMO_POSITION_SNAPSHOTS, DEMO_MONTHLY_CHANGE } from '../../lib/fixtures'
import { buildAllocationRows, computeTotalValueEur } from '../../lib/allocation'
import { formatEur } from '../../lib/format'
import { StatCard } from '../../components/StatCard'
import { Card } from '../../components/Card'
import { DeviationChart } from './DeviationChart'
import { AllocationTable } from './AllocationTable'

export function Overview() {
  const rows = buildAllocationRows(ASSETS, DEMO_POSITION_SNAPSHOTS)
  const totalValueEur = computeTotalValueEur(DEMO_POSITION_SNAPSHOTS)
  const { netContributionsEur, marketChangeEur } = DEMO_MONTHLY_CHANGE

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard label="Total Portfolio Value" value={formatEur(totalValueEur)} />
        <StatCard
          label="Net Contributions This Month"
          value={formatEur(netContributionsEur)}
          icon={<TrendingUp size={16} />}
        />
        <StatCard
          label="Market Gain/Loss This Month"
          value={formatEur(marketChangeEur)}
          icon={marketChangeEur >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        />
      </div>

      <Card title="Deviation from Target (percentage points)">
        <DeviationChart rows={rows} />
      </Card>

      <AllocationTable rows={rows} />
    </div>
  )
}
