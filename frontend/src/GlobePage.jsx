import { useMemo } from 'react'
import ChartCard from './components/ChartCard'
import GlobeChart from './components/GlobeChart'

// Fully linked to the crossfilter, like the flat map: the state group
// excludes its own filter, arcs/points reflect every other selection, and
// clicking a state toggles the shared state filter.
export default function GlobePage({ store, filters, version, theme, actions }) {
  const rows = useMemo(
    () => store.groups.ordersByState.all(),
    [store, version],
  )

  // state → region lookup for hub assignment (from the raw records).
  const regionOf = useMemo(() => {
    const m = new Map()
    for (const r of store.cf.all()) {
      if (!m.has(r.state)) m.set(r.state, r.region)
    }
    return m
  }, [store])

  return (
    <div className="globe-page">
      <ChartCard
        title="Shipments from regional hubs"
        hint={
          filters.states.length
            ? filters.states.join(', ')
            : 'drag to rotate · scroll to zoom · click a state to filter'
        }
        active={filters.states.length > 0}
        onClear={actions.clearStates}
      >
        <GlobeChart
          rows={rows}
          regionOf={regionOf}
          selected={filters.states}
          theme={theme}
          onToggle={actions.toggleState}
        />
      </ChartCard>
    </div>
  )
}
