import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG, makeLayout, NO_NATIVE_DIMMING } from '../plotlyTheme'
import { AMOUNT_BIN } from '../useDashboard'
import { CATEGORY_ORDER, colorForCategory, dimmed } from '../theme'

export default function AmountChart({ group, range, version, theme, onRange }) {
  const bins = useMemo(
    () => [...group.all()].sort((a, b) => a.key - b.key),
    [group, version],
  )

  const inRange = (key) => !range || (key >= range[0] && key < range[1])

  const handleSelected = (e) => {
    const r = e && e.range && e.range.x
    if (!r) return
    // Snap the box-select edges outward to whole $25 bins.
    const lo = Math.max(0, Math.floor(r[0] / AMOUNT_BIN) * AMOUNT_BIN)
    const hi = Math.ceil(r[1] / AMOUNT_BIN) * AMOUNT_BIN
    if (hi > lo) onRange([lo, hi])
  }

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat) => {
        const color = colorForCategory(theme, cat)
        return {
          type: 'bar',
          name: cat,
          x: bins.map((b) => b.key + AMOUNT_BIN / 2),
          y: bins.map((b) => b.value[cat] || 0),
          width: AMOUNT_BIN * 0.92,
          customdata: bins.map((b) => [b.key, b.key + AMOUNT_BIN]),
          marker: {
            color: bins.map((b) => (inRange(b.key) ? color : dimmed(color))),
            line: { width: 0 },
          },
          hovertemplate: `$%{customdata[0]}–$%{customdata[1]} · ${cat}<br><b>%{y}</b> orders<extra></extra>`,
          ...NO_NATIVE_DIMMING,
        }
      })}
      layout={makeLayout(theme, {
        barmode: 'stack',
        dragmode: 'select',
        selectdirection: 'h',
        xaxis: { tickprefix: '$' },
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
