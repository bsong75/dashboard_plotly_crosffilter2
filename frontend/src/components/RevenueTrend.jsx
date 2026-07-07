import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'

export default function RevenueTrend({ records, theme }) {
  const { x, daily, avg } = useMemo(() => {
    const byDay = new Map()
    for (const r of records) {
      byDay.set(r.day, (byDay.get(r.day) || 0) + r.amount)
    }
    const days = [...byDay.keys()].sort((a, b) => a - b)
    const daily = days.map((d) => byDay.get(d))
    // Trailing 7-day mean (shorter window at the start of the series).
    const avg = daily.map((_, i) => {
      const start = Math.max(0, i - 6)
      const win = daily.slice(start, i + 1)
      return win.reduce((s, v) => s + v, 0) / win.length
    })
    return { x: days.map((d) => new Date(d)), daily, avg }
  }, [records])

  return (
    <Plot
      data={[
        {
          type: 'scatter',
          mode: 'lines',
          name: 'Daily',
          x,
          y: daily,
          line: { color: theme.accentDim, width: 1 },
          hovertemplate: '<b>%{y:$,.0f}</b> daily<extra></extra>',
        },
        {
          type: 'scatter',
          mode: 'lines',
          name: '7-day avg',
          x,
          y: avg,
          line: { color: theme.accent, width: 2 },
          hovertemplate: '<b>%{y:$,.0f}</b> 7-day avg<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, {
        hovermode: 'x unified',
        showlegend: true,
        legend: {
          orientation: 'h',
          x: 0,
          y: 1.12,
          font: { size: 11, color: theme.ink2 },
        },
        xaxis: { hoverformat: '%b %e' },
        yaxis: { tickformat: '$~s' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
