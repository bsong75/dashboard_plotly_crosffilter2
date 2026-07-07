import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout } from '../plotlyTheme'
import { CATEGORY_ORDER, colorForCategory, dimmed } from '../theme'

const ORDER = ['West', 'South', 'Midwest', 'Northeast']

export default function RegionChart({
  group,
  selected,
  version,
  theme,
  onToggle,
}) {
  const rows = useMemo(() => {
    const byKey = new Map(group.all().map((r) => [r.key, r.value]))
    return ORDER.filter((k) => byKey.has(k)).map((k) => ({
      key: k,
      value: byKey.get(k),
    }))
  }, [group, version])

  const isOn = (key) => selected.length === 0 || selected.includes(key)

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat) => {
        const color = colorForCategory(theme, cat)
        return {
          type: 'bar',
          name: cat,
          x: rows.map((r) => r.key),
          y: rows.map((r) => r.value[cat] || 0),
          marker: {
            color: rows.map((r) => (isOn(r.key) ? color : dimmed(color))),
            // Hairline surface gap between stacked segments.
            line: { color: theme.surface, width: 1 },
          },
          hovertemplate: `%{x} · ${cat}<br><b>%{y}</b> orders<extra></extra>`,
        }
      })}
      layout={makeLayout(theme, {
        barmode: 'stack',
        bargap: 0.45,
        xaxis: { gridcolor: 'rgba(0,0,0,0)' },
      })}
      config={BASE_CONFIG}
      onClick={(e) => {
        const p = e && e.points && e.points[0]
        if (p) onToggle(p.x)
      }}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
