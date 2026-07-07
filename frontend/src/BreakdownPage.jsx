import { useMemo } from 'react'
import ChartCard from './components/ChartCard'
import SunburstChart from './components/SunburstChart'
import WeekdayHeatmap from './components/WeekdayHeatmap'
import RevenueTrend from './components/RevenueTrend'

// Read-only views over the same crossfilter: allFiltered() honors every
// active filter, so selections made on the Overview page carry over here.
export default function BreakdownPage({ cf, version, theme }) {
  const records = useMemo(() => cf.allFiltered(), [cf, version])

  return (
    <div className="grid breakdown">
      <ChartCard
        title="Revenue by category and region"
        hint="inner ring = category, outer = region · hover for values"
        className="sunburst"
      >
        <SunburstChart records={records} theme={theme} />
      </ChartCard>

      <ChartCard
        title="Orders by weekday and category"
        hint="darker = more orders"
      >
        <WeekdayHeatmap records={records} theme={theme} />
      </ChartCard>

      <ChartCard
        title="Daily revenue"
        hint="7-day trailing average over daily totals"
      >
        <RevenueTrend records={records} theme={theme} />
      </ChartCard>
    </div>
  )
}
