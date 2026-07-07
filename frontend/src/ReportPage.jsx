import { useMemo, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import RevenueTrend from './components/RevenueTrend'
import SunburstChart from './components/SunburstChart'
import WeekdayHeatmap from './components/WeekdayHeatmap'
import TreemapChart from './components/TreemapChart'
import ViolinChart from './components/ViolinChart'
import StateScatter from './components/StateScatter'

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const num = new Intl.NumberFormat('en-US')

function PageInner({ number, title, hint, children }) {
  return (
    <div className="page-inner">
      <header>
        <h2>{title}</h2>
        <p className="hint">{hint}</p>
      </header>
      <div className="page-chart">{children}</div>
      <footer className="hint">— {number} —</footer>
    </div>
  )
}

// A flippable "printed report" (StPageFlip via react-pageflip). Pages hold
// live charts fed by the shared crossfilter, so Overview filters restyle the
// report in place.
export default function ReportPage({ cf, version, theme }) {
  const records = useMemo(() => cf.allFiltered(), [cf, version])
  const book = useRef(null)
  const [current, setCurrent] = useState(0)

  const totals = useMemo(
    () => ({
      orders: records.length,
      revenue: records.reduce((s, r) => s + r.amount, 0),
    }),
    [records],
  )

  const flip = (dir) => {
    const pf = book.current && book.current.pageFlip()
    if (!pf) return
    dir > 0 ? pf.flipNext() : pf.flipPrev()
  }

  return (
    <div className="report">
      <HTMLFlipBook
        ref={book}
        width={440}
        height={560}
        size="stretch"
        minWidth={300}
        maxWidth={560}
        minHeight={420}
        maxHeight={700}
        showCover
        maxShadowOpacity={0.25}
        mobileScrollSupport={false}
        onFlip={(e) => setCurrent(e.data)}
        className="book"
      >
        <div className="book-page cover">
          <div className="cover-inner">
            <p className="hint">sample data · last 180 days</p>
            <h2>Orders Report</h2>
            <div className="cover-stats">
              <div>
                <span className="tile-label">Orders</span>
                <span className="tile-value">{num.format(totals.orders)}</span>
              </div>
              <div>
                <span className="tile-label">Revenue</span>
                <span className="tile-value">
                  {money.format(totals.revenue)}
                </span>
              </div>
            </div>
            <p className="hint">drag a page corner — or use the arrows below</p>
          </div>
        </div>

        <div className="book-page">
          <PageInner
            number={1}
            title="Daily revenue"
            hint="7-day trailing average over daily totals"
          >
            <RevenueTrend records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page">
          <PageInner
            number={2}
            title="Revenue by category and region"
            hint="inner ring = category, outer = region"
          >
            <SunburstChart records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page">
          <PageInner
            number={3}
            title="Orders by weekday and category"
            hint="darker = more orders"
          >
            <WeekdayHeatmap records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page">
          <PageInner
            number={4}
            title="Revenue share"
            hint="area = revenue"
          >
            <TreemapChart records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page">
          <PageInner
            number={5}
            title="Order amount by category"
            hint="violin = distribution shape · line = mean"
          >
            <ViolinChart records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page">
          <PageInner
            number={6}
            title="State performance"
            hint="one dot per state · orders vs revenue"
          >
            <StateScatter records={records} theme={theme} />
          </PageInner>
        </div>

        <div className="book-page cover back">
          <div className="cover-inner">
            <h2>That's the story so far.</h2>
            <p className="hint">
              Set filters on the Overview page and flip through again — every
              chart in this report re-draws from the same crossfilter.
            </p>
          </div>
        </div>
      </HTMLFlipBook>

      <div className="book-nav">
        <button className="chip" onClick={() => flip(-1)}>
          ‹ prev
        </button>
        <span className="hint">page {current + 1} of 8</span>
        <button className="chip" onClick={() => flip(1)}>
          next ›
        </button>
      </div>
    </div>
  )
}
