import { useEffect, useMemo, useRef, useState } from 'react'
import Plot from './components/Plot'
import { BASE_CONFIG, makeLayout } from './plotlyTheme'
import RevenueTrend from './components/RevenueTrend'
import SunburstChart from './components/SunburstChart'
import GlobeChart from './components/GlobeChart'
import { colorForCategory, dimmed } from './theme'
import { AMOUNT_BIN } from './useDashboard'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function DailyOrders({ records, theme }) {
  const bins = useMemo(() => {
    const m = new Map()
    for (const r of records) m.set(r.day, (m.get(r.day) || 0) + 1)
    return [...m.entries()].sort((a, b) => a[0] - b[0])
  }, [records])
  return (
    <Plot
      data={[
        {
          type: 'bar',
          x: bins.map(([d]) => new Date(d)),
          y: bins.map(([, v]) => v),
          marker: { color: theme.accent, line: { width: 0 } },
          hovertemplate: '%{x|%b %e}<br><b>%{y}</b> orders<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, { bargap: 0.15 })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

function WeekdayBars({ records, theme }) {
  const counts = useMemo(() => {
    const m = DAYS.map(() => 0)
    for (const r of records) m[(new Date(r.day).getUTCDay() + 6) % 7] += 1
    return m
  }, [records])
  return (
    <Plot
      data={[
        {
          type: 'bar',
          x: DAYS,
          y: counts,
          // The weekend dip is the subject, so those bars carry the accent.
          marker: {
            color: DAYS.map((_, i) =>
              i >= 5 ? theme.accent : dimmed(theme.accent, 0.35),
            ),
            line: { width: 0 },
          },
          hovertemplate: '%{x}<br><b>%{y}</b> orders<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, {
        bargap: 0.35,
        xaxis: { gridcolor: 'rgba(0,0,0,0)' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

function CategoryBars({ records, theme }) {
  const rows = useMemo(() => {
    const m = new Map()
    for (const r of records) m.set(r.category, (m.get(r.category) || 0) + r.amount)
    return [...m.entries()].sort((a, b) => a[1] - b[1])
  }, [records])
  return (
    <Plot
      data={[
        {
          type: 'bar',
          orientation: 'h',
          y: rows.map(([k]) => k),
          x: rows.map(([, v]) => v),
          marker: {
            color: rows.map(([k]) => colorForCategory(theme, k)),
            line: { width: 0 },
          },
          hovertemplate: '%{y}<br><b>%{x:$,.0f}</b> revenue<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, {
        bargap: 0.35,
        xaxis: { tickformat: '$~s' },
        yaxis: { gridcolor: 'rgba(0,0,0,0)' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

function TailHistogram({ records, theme }) {
  const bins = useMemo(() => {
    const m = new Map()
    for (const r of records) {
      const bin = Math.floor(r.amount / AMOUNT_BIN) * AMOUNT_BIN
      m.set(bin, (m.get(bin) || 0) + 1)
    }
    return [...m.entries()].sort((a, b) => a[0] - b[0])
  }, [records])
  return (
    <Plot
      data={[
        {
          type: 'bar',
          x: bins.map(([k]) => k + AMOUNT_BIN / 2),
          y: bins.map(([, v]) => v),
          width: AMOUNT_BIN * 0.92,
          customdata: bins.map(([k]) => [k, k + AMOUNT_BIN]),
          marker: {
            color: bins.map(([k]) =>
              k >= 200 ? theme.accent : dimmed(theme.accent, 0.35),
            ),
            line: { width: 0 },
          },
          hovertemplate:
            '$%{customdata[0]}–$%{customdata[1]}<br><b>%{y}</b> orders<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, { xaxis: { tickprefix: '$' } })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

const STEPS = [
  {
    key: 'daily',
    title: 'Six months of orders',
    chartTitle: 'Orders per day',
    body: 'Five thousand orders came in over the last 180 days. Each bar is one day. The rhythm looks noisy up close — but a few clear patterns hide inside it. Scroll on.',
    render: (r, t) => <DailyOrders records={r} theme={t} />,
  },
  {
    key: 'trend',
    title: 'The business is growing',
    chartTitle: 'Daily revenue · 7-day average',
    body: 'Smooth the daily noise with a 7-day average and the slope shows itself: recent weeks carry noticeably more revenue than the start of the window.',
    render: (r, t) => <RevenueTrend records={r} theme={t} />,
  },
  {
    key: 'weekday',
    title: 'Weekends are quiet',
    chartTitle: 'Orders by weekday',
    body: 'Saturdays and Sundays (highlighted) run well below the weekday pace — roughly a third fewer orders. If you staff support or plan promotions by day of week, this is the chart to remember.',
    render: (r, t) => <WeekdayBars records={r} theme={t} />,
  },
  {
    key: 'categories',
    title: 'Electronics punches above its weight',
    chartTitle: 'Revenue by category',
    body: 'Clothing generates the most orders, but Electronics — with a median ticket several times higher — competes for the top of the revenue table. Volume and value are different games.',
    render: (r, t) => <CategoryBars records={r} theme={t} />,
  },
  {
    key: 'globe-us',
    title: 'Where the orders live',
    chartTitle: 'Orders across the country',
    body: 'Every state ordered at least once, shipped along the animated lanes from four regional hubs. Demand follows population — a few tall spikes tower over a long, thin tail. Keep scrolling and we’ll fly closer.',
    globe: { view: { lat: 39, lng: -98, altitude: 1.5 }, highlight: [] },
  },
  {
    key: 'globe-ca',
    title: 'California carries the West',
    chartTitle: 'Focus: California',
    body: 'California alone produces roughly one in eight orders nationwide — the single largest state by volume, anchoring the whole western region served from the Reno hub.',
    globe: { view: { lat: 37.2, lng: -119.3, altitude: 0.6 }, highlight: ['CA'] },
  },
  {
    key: 'globe-south',
    title: 'The South runs on two engines',
    chartTitle: 'Focus: Texas & Florida',
    body: 'Texas and Florida together roughly match California’s volume, and the Dallas hub fans out across more states than any other — sixteen, plus DC.',
    globe: { view: { lat: 29.5, lng: -92.0, altitude: 1.0 }, highlight: ['TX', 'FL'] },
  },
  {
    key: 'globe-ne',
    title: 'Small states, dense demand',
    chartTitle: 'Focus: the Northeast corridor',
    body: 'The Northeast is tiny on the map but dense in orders — New York, New Jersey and Massachusetts pack big volume into the shortest shipping lanes of any hub.',
    globe: { view: { lat: 41.3, lng: -73.5, altitude: 0.45 }, highlight: ['NY', 'NJ', 'MA', 'CT', 'RI', 'PA'] },
  },
  {
    key: 'tail',
    title: 'A long tail of big tickets',
    chartTitle: 'Order amount distribution',
    body: 'Most orders sit under $100, but the highlighted tail above $200 — a small share of orders — carries an outsized share of revenue. Losing a handful of big-ticket customers hurts more than the count suggests.',
    render: (r, t) => <TailHistogram records={r} theme={t} />,
  },
  {
    key: 'explore',
    title: 'Now explore it yourself',
    chartTitle: 'Revenue by category and region',
    body: 'Every pattern in this story came from the same five thousand rows. Head back to the Overview and drag, click, and cross-filter your own questions out of them.',
    render: (r, t) => <SunburstChart records={r} theme={t} />,
    explore: true,
  },
]

// Scrollytelling: text steps scroll in the left column while the graphic
// panel sticks on the right; an IntersectionObserver watching the middle
// band of the viewport decides which step drives the chart. Uses the full
// dataset — Overview filters are deliberately ignored here.
export default function StoryPage({ cf, theme, onExplore }) {
  const records = useMemo(() => cf.all(), [cf])
  const [active, setActive] = useState(0)
  const stepRefs = useRef([])

  // Aggregates for the globe steps (full dataset, like the rest of the story).
  const stateRows = useMemo(() => {
    const m = new Map()
    for (const r of records) m.set(r.state, (m.get(r.state) || 0) + 1)
    return [...m.entries()].map(([key, value]) => ({ key, value }))
  }, [records])
  const regionOf = useMemo(() => {
    const m = new Map()
    for (const r of records) if (!m.has(r.state)) m.set(r.state, r.region)
    return m
  }, [records])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number(e.target.dataset.step))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    stepRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const step = STEPS[active]

  return (
    <div className="story">
      <div className="story-steps">
        {STEPS.map((s, i) => (
          <section
            key={s.key}
            data-step={i}
            ref={(el) => (stepRefs.current[i] = el)}
            className={`story-step${i === active ? ' active' : ''}`}
          >
            <div className="story-step-card">
              <h2>{s.title}</h2>
              <p>{s.body}</p>
              {s.explore && (
                <button className="clear-all" onClick={onExplore}>
                  Go to Overview →
                </button>
              )}
            </div>
          </section>
        ))}
      </div>

      <div className="story-graphic">
        <div className="card">
          <header className="card-head">
            <div>
              <h2>{step.chartTitle}</h2>
              <p className="hint">
                step {active + 1} of {STEPS.length}
              </p>
            </div>
          </header>
          <div className="card-body">
            {step.globe ? (
              // Constant key: consecutive globe steps reuse one instance, so
              // the camera flies between views instead of remounting.
              <div className="story-chart" key="story-globe">
                <GlobeChart
                  rows={stateRows}
                  regionOf={regionOf}
                  selected={step.globe.highlight}
                  theme={theme}
                  onToggle={() => {}}
                  view={step.globe.view}
                />
              </div>
            ) : (
              <div className="story-chart" key={step.key}>
                {step.render(records, theme)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
