import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'
import { CATEGORY_ORDER } from '../theme'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function WeekdayHeatmap({ records, theme }) {
  const z = useMemo(() => {
    const m = DAYS.map(() => CATEGORY_ORDER.map(() => 0))
    for (const r of records) {
      const day = (new Date(r.day).getUTCDay() + 6) % 7 // Mon = 0
      const cat = CATEGORY_ORDER.indexOf(r.category)
      if (cat !== -1) m[day][cat] += 1
    }
    return m
  }, [records])

  return (
    <Plot
      data={[
        {
          type: 'heatmap',
          x: CATEGORY_ORDER,
          y: DAYS,
          z,
          zmin: 0,
          colorscale: theme.mapScale,
          xgap: 2,
          ygap: 2,
          hovertemplate: '%{y} · %{x}<br><b>%{z}</b> orders<extra></extra>',
          colorbar: {
            thickness: 8,
            len: 0.8,
            outlinewidth: 0,
            tickfont: { size: 11, color: theme.muted },
          },
        },
      ]}
      layout={makeLayout(theme, {
        margin: { l: 8, r: 8, t: 8, b: 8 },
        xaxis: { gridcolor: 'rgba(0,0,0,0)', side: 'top' },
        yaxis: { gridcolor: 'rgba(0,0,0,0)', autorange: 'reversed' },
      })}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
