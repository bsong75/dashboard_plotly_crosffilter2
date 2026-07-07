import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'
import { colorForCategory, dimmed } from '../theme'

export default function CategoryChart({
  group,
  selected,
  version,
  theme,
  onToggle,
}) {
  // Ascending sort puts the largest bar at the top of a horizontal chart.
  const rows = useMemo(
    () => [...group.all()].sort((a, b) => a.value - b.value),
    [group, version],
  )

  const isOn = (key) => selected.length === 0 || selected.includes(key)

  return (
    <Plot
      data={[
        {
          type: 'bar',
          orientation: 'h',
          y: rows.map((r) => r.key),
          x: rows.map((r) => r.value),
          marker: {
            color: rows.map((r) => {
              const color = colorForCategory(theme, r.key)
              return isOn(r.key) ? color : dimmed(color)
            }),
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
      onClick={(e) => {
        const p = e && e.points && e.points[0]
        if (p) onToggle(p.y)
      }}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
