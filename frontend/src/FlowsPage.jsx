import { useMemo } from 'react'
import ChartCard from './components/ChartCard'
import SankeyChart from './components/SankeyChart'
import RadialChart from './components/RadialChart'
import TreemapChart from './components/TreemapChart'

// Read-only views over the same crossfilter, like the Breakdown page:
// filters set on the Overview page apply here too.
export default function FlowsPage({ cf, version, theme }) {
  const records = useMemo(() => cf.allFiltered(), [cf, version])

  return (
    <div className="grid flows">
      <ChartCard
        title="Orders by weekday"
        hint="stacked by category · Monday at top, clockwise"
        className="radial"
      >
        <RadialChart records={records} theme={theme} />
      </ChartCard>

      <ChartCard
        title="Revenue flow: region → category"
        hint="link width = revenue · hover links and nodes for values"
      >
        <SankeyChart records={records} theme={theme} />
      </ChartCard>

      <ChartCard
        title="Revenue share"
        hint="area = revenue · same hierarchy as the sunburst"
      >
        <TreemapChart records={records} theme={theme} />
      </ChartCard>
    </div>
  )
}
