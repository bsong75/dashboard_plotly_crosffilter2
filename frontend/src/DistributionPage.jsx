import { useMemo } from 'react'
import ChartCard from './components/ChartCard'
import Legend from './components/Legend'
import ViolinChart from './components/ViolinChart'
import RadarChart from './components/RadarChart'
import StateScatter from './components/StateScatter'

// Read-only views over the same crossfilter; Overview filters apply here.
export default function DistributionPage({ cf, version, theme }) {
  const records = useMemo(() => cf.allFiltered(), [cf, version])

  return (
    <>
      <Legend theme={theme} />
      <div className="grid distribution">
        <ChartCard
          title="Category mix by region"
          hint="each category's share of a region's orders"
          className="radar"
        >
          <RadarChart records={records} theme={theme} />
        </ChartCard>

        <ChartCard
          title="Order amount by category"
          hint="violin = distribution shape · line = mean"
        >
          <ViolinChart records={records} theme={theme} />
        </ChartCard>

        <ChartCard
          title="State performance"
          hint="one dot per state · hover for details"
        >
          <StateScatter records={records} theme={theme} />
        </ChartCard>
      </div>
    </>
  )
}
