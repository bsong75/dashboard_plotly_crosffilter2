import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG } from '../plotlyTheme'
import { CATEGORY_ORDER, colorForCategory } from '../theme'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

export default function RadialChart({ records, theme }) {
  const counts = useMemo(() => {
    const m = CATEGORY_ORDER.map(() => DAYS.map(() => 0))
    for (const r of records) {
      const day = (new Date(r.day).getUTCDay() + 6) % 7 // Mon = 0
      const cat = CATEGORY_ORDER.indexOf(r.category)
      if (cat !== -1) m[cat][day] += 1
    }
    return m
  }, [records])

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat, i) => ({
        type: 'barpolar',
        name: cat,
        theta: DAYS,
        r: counts[i],
        marker: { color: colorForCategory(theme, cat), line: { width: 0 } },
        hovertemplate: `%{theta} · ${cat}<br><b>%{r}</b> orders<extra></extra>`,
      }))}
      layout={{
        autosize: true,
        margin: { l: 40, r: 40, t: 24, b: 24 },
        paper_bgcolor: theme.surface,
        font: { family: FONT, size: 12, color: theme.muted },
        showlegend: false,
        polar: {
          bgcolor: theme.surface,
          barmode: 'stack',
          bargap: 0.15,
          angularaxis: {
            direction: 'clockwise',
            rotation: 90,
            gridcolor: theme.grid,
            linecolor: theme.axis,
            tickfont: { size: 12, color: theme.ink2 },
          },
          radialaxis: {
            angle: 90,
            tickangle: 90,
            gridcolor: theme.grid,
            linecolor: 'rgba(0,0,0,0)',
            tickfont: { size: 10, color: theme.muted },
          },
        },
        hoverlabel: {
          bgcolor: theme.tooltipBg,
          bordercolor: theme.border,
          font: { family: FONT, size: 12, color: theme.ink },
        },
      }}
      config={BASE_CONFIG}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
