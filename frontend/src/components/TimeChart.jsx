import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout, NO_NATIVE_DIMMING } from '../plotlyTheme'
import { DAY_MS } from '../useDashboard'
import { CATEGORY_ORDER, colorForCategory, dimmed } from '../theme'

export default function TimeChart({ group, range, version, theme, onRange }) {
  const bins = useMemo(() => group.all(), [group, version])

  const inRange = (key) => !range || (key >= range[0] && key < range[1])
  const x = bins.map((b) => new Date(b.key))

  const handleSelected = (e) => {
    const r = e && e.range && e.range.x
    if (!r) return
    // Snap the box-select edges to whole days.
    const lo = Math.floor(Date.parse(r[0]) / DAY_MS) * DAY_MS
    const hi = Math.ceil(Date.parse(r[1]) / DAY_MS) * DAY_MS
    if (hi > lo) onRange([lo, hi])
  }

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat) => {
        const color = colorForCategory(theme, cat)
        return {
          type: 'bar',
          name: cat,
          x,
          y: bins.map((b) => b.value[cat] || 0),
          marker: {
            color: bins.map((b) => (inRange(b.key) ? color : dimmed(color))),
            line: { width: 0 },
          },
          hovertemplate: `%{x|%b %e} · ${cat}<br><b>%{y}</b> orders<extra></extra>`,
          ...NO_NATIVE_DIMMING,
        }
      })}
      layout={makeLayout(theme, {
        barmode: 'stack',
        dragmode: 'select',
        selectdirection: 'h',
        bargap: 0.15,
      })}
      config={BASE_CONFIG}
      onSelected={handleSelected}
      onDeselect={() => onRange(null)}
      onDoubleClick={() => onRange(null)}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
