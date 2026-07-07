import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'

export default function StateScatter({ records, theme }) {
  const { x, y, text } = useMemo(() => {
    const byState = new Map() // state → {orders, revenue}
    for (const r of records) {
      const s = byState.get(r.state) || { orders: 0, revenue: 0 }
      s.orders += 1
      s.revenue += r.amount
      byState.set(r.state, s)
    }
    const states = [...byState.keys()].sort()
    return {
      x: states.map((s) => byState.get(s).orders),
      y: states.map((s) => byState.get(s).revenue),
      text: states,
    }
  }, [records])

  return (
    <Plot
      data={[
        {
          type: 'scatter',
          mode: 'markers',
          x,
          y,
          text,
          marker: {
            size: 9,
            color: theme.accent,
            opacity: 0.85,
            // Surface ring keeps overlapping dots distinguishable.
            line: { color: theme.surface, width: 1 },
          },
          hovertemplate:
            '<b>%{text}</b><br>%{x} orders · %{y:$,.0f} revenue<extra></extra>',
        },
      ]}
      layout={makeLayout(theme, {
        margin: { l: 48, r: 8, t: 8, b: 40 },
        xaxis: { title: { text: 'orders', font: { size: 11 } } },
        yaxis: { tickformat: '$~s' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
