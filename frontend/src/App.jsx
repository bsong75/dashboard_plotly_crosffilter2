import { useMemo, useState } from 'react'
import { useDashboard } from './useDashboard'
import BreakdownPage from './BreakdownPage'
import FlowsPage from './FlowsPage'
import DistributionPage from './DistributionPage'
import StoryPage from './StoryPage'
import GlobePage from './GlobePage'
import ReportPage from './ReportPage'
import { useTheme } from './theme'
import StatTiles from './components/StatTiles'
import ChartCard from './components/ChartCard'
import TimeChart from './components/TimeChart'
import CategoryChart from './components/CategoryChart'
import RegionChart from './components/RegionChart'
import AmountChart from './components/AmountChart'
import USMap from './components/USMap'
import Legend from './components/Legend'

const dateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export default function App() {
  const theme = useTheme()
  const [page, setPage] = useState('overview')
  const {
    loading,
    error,
    store,
    filters,
    hasFilters,
    version,
    actions,
    totalRecords,
  } = useDashboard()

  const totals = useMemo(
    () => (store ? store.groups.totals.value() : null),
    [store, version],
  )

  if (error) {
    return (
      <main className="page center">
        <p className="error">
          Couldn't load data ({error}). Is the backend running on port 8000?
        </p>
      </main>
    )
  }
  if (loading) {
    return (
      <main className="page center">
        <p className="hint">Loading orders…</p>
      </main>
    )
  }

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>Orders Dashboard</h1>
          <p className="hint">
            {page === 'overview'
              ? 'Sample data · last 180 days · every chart filters the others'
              : page === 'story'
                ? 'Scroll — the chart follows the story · uses the full dataset'
                : 'Sample data · last 180 days · filters from Overview apply here'}
          </p>
        </div>
        <div className="head-actions">
          <nav className="tabs" aria-label="Pages">
            <button
              className={page === 'overview' ? 'active' : ''}
              onClick={() => setPage('overview')}
            >
              Overview
            </button>
            <button
              className={page === 'breakdown' ? 'active' : ''}
              onClick={() => setPage('breakdown')}
            >
              Breakdown
            </button>
            <button
              className={page === 'flows' ? 'active' : ''}
              onClick={() => setPage('flows')}
            >
              Flows
            </button>
            <button
              className={page === 'distribution' ? 'active' : ''}
              onClick={() => setPage('distribution')}
            >
              Distribution
            </button>
            <button
              className={page === 'globe' ? 'active' : ''}
              onClick={() => setPage('globe')}
            >
              Globe
            </button>
            <button
              className={page === 'story' ? 'active' : ''}
              onClick={() => setPage('story')}
            >
              Story
            </button>
            <button
              className={page === 'report' ? 'active' : ''}
              onClick={() => setPage('report')}
            >
              Report
            </button>
          </nav>
          {hasFilters && (
            <button className="clear-all" onClick={actions.clearAll}>
              Clear all filters
            </button>
          )}
        </div>
      </header>

      {page !== 'story' && (
        <StatTiles totals={totals} totalRecords={totalRecords} />
      )}

      {page === 'breakdown' ? (
        <BreakdownPage cf={store.cf} version={version} theme={theme} />
      ) : page === 'flows' ? (
        <FlowsPage cf={store.cf} version={version} theme={theme} />
      ) : page === 'distribution' ? (
        <DistributionPage cf={store.cf} version={version} theme={theme} />
      ) : page === 'globe' ? (
        <GlobePage
          store={store}
          filters={filters}
          version={version}
          theme={theme}
          actions={actions}
        />
      ) : page === 'story' ? (
        <StoryPage
          cf={store.cf}
          theme={theme}
          onExplore={() => setPage('overview')}
        />
      ) : page === 'report' ? (
        <ReportPage cf={store.cf} version={version} theme={theme} />
      ) : (
        <>
      <Legend theme={theme} />

      <div className="layout">
        <div className="grid">
        <ChartCard
          title="Orders over time"
          hint={
            filters.date
              ? `${dateFmt.format(filters.date[0])} – ${dateFmt.format(filters.date[1] - 1)}`
              : 'drag to select a date range · double-click to reset'
          }
          active={!!filters.date}
          onClear={() => actions.setDateRange(null)}
        >
          <TimeChart
            group={store.groups.ordersByDay}
            range={filters.date}
            version={version}
            theme={theme}
            onRange={actions.setDateRange}
          />
        </ChartCard>

        <ChartCard
          title="Revenue by category"
          hint={
            filters.categories.length
              ? filters.categories.join(', ')
              : 'click bars to filter · click again to remove'
          }
          active={filters.categories.length > 0}
          onClear={actions.clearCategories}
        >
          <CategoryChart
            group={store.groups.revenueByCategory}
            selected={filters.categories}
            version={version}
            theme={theme}
            onToggle={actions.toggleCategory}
          />
        </ChartCard>

        <ChartCard
          title="Orders by region"
          hint={
            filters.regions.length
              ? filters.regions.join(', ')
              : 'click bars to filter · click again to remove'
          }
          active={filters.regions.length > 0}
          onClear={actions.clearRegions}
        >
          <RegionChart
            group={store.groups.ordersByRegion}
            selected={filters.regions}
            version={version}
            theme={theme}
            onToggle={actions.toggleRegion}
          />
        </ChartCard>

        <ChartCard
          title="Order amount"
          hint={
            filters.amount
              ? `$${filters.amount[0]} – $${filters.amount[1]}`
              : 'drag to select an amount range · double-click to reset'
          }
          active={!!filters.amount}
          onClear={() => actions.setAmountRange(null)}
        >
          <AmountChart
            group={store.groups.ordersByAmount}
            range={filters.amount}
            version={version}
            theme={theme}
            onRange={actions.setAmountRange}
          />
        </ChartCard>
        </div>

        <div className="map-col">
          <ChartCard
            title="Orders by state"
            hint={
              filters.states.length
                ? filters.states.join(', ')
                : 'click states to filter · click again to remove'
            }
            active={filters.states.length > 0}
            onClear={actions.clearStates}
          >
            <USMap
              group={store.groups.ordersByState}
              selected={filters.states}
              version={version}
              theme={theme}
              onToggle={actions.toggleState}
            />
          </ChartCard>
        </div>
      </div>
        </>
      )}
    </main>
  )
}
