import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'
import { CATEGORY_ORDER, colorForCategory, dimmed } from '../theme'

export default function ViolinChart({ records, theme }) {
  const amounts = useMemo(() => {
    const m = new Map(CATEGORY_ORDER.map((c) => [c, []]))
    for (const r of records) {
      const list = m.get(r.category)
      if (list) list.push(r.amount)
    }
    return m
  }, [records])

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat) => {
        const color = colorForCategory(theme, cat)
        return {
          type: 'violin',
          name: cat,
          x0: cat,
          y: amounts.get(cat),
          line: { color, width: 2 },
          fillcolor: dimmed(color, 0.35),
          meanline: { visible: true },
          points: false,
          hoveron: 'violins',
        }
      })}
      layout={makeLayout(theme, {
        xaxis: { gridcolor: 'rgba(0,0,0,0)' },
        yaxis: { tickprefix: '$', rangemode: 'tozero' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
