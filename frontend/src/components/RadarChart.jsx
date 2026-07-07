import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG } from '../plotlyTheme'
import { CATEGORY_ORDER, REGION_ORDER, colorForCategory } from '../theme'

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

export default function RadarChart({ records, theme }) {
  // Each category's share of a region's orders (%), so regions of very
  // different sizes stay comparable.
  const shares = useMemo(() => {
    const counts = new Map(
      REGION_ORDER.map((r) => [r, new Map(CATEGORY_ORDER.map((c) => [c, 0]))]),
    )
    const totals = new Map(REGION_ORDER.map((r) => [r, 0]))
    for (const r of records) {
      const region = counts.get(r.region)
      if (!region || !region.has(r.category)) continue
      region.set(r.category, region.get(r.category) + 1)
      totals.set(r.region, totals.get(r.region) + 1)
    }
    return CATEGORY_ORDER.map((cat) =>
      REGION_ORDER.map((region) => {
        const total = totals.get(region)
        return total ? (100 * counts.get(region).get(cat)) / total : 0
      }),
    )
  }, [records])

  // Repeat the first point so each polygon closes.
  const theta = [...REGION_ORDER, REGION_ORDER[0]]

  return (
    <Plot
      data={CATEGORY_ORDER.map((cat, i) => ({
        type: 'scatterpolar',
        mode: 'lines+markers',
        name: cat,
        theta,
        r: [...shares[i], shares[i][0]],
        line: { color: colorForCategory(theme, cat), width: 2 },
        marker: { size: 6 },
        hovertemplate: `%{theta} · ${cat}<br><b>%{r:.0f}%</b> of orders<extra></extra>`,
      }))}
      layout={{
        autosize: true,
        margin: { l: 48, r: 48, t: 24, b: 24 },
        paper_bgcolor: theme.surface,
        font: { family: FONT, size: 12, color: theme.muted },
        showlegend: false,
        polar: {
          bgcolor: theme.surface,
          angularaxis: {
            gridcolor: theme.grid,
            linecolor: theme.axis,
            tickfont: { size: 12, color: theme.ink2 },
          },
          radialaxis: {
            angle: 90,
            tickangle: 90,
            ticksuffix: '%',
            gridcolor: theme.grid,
            linecolor: 'rgba(0,0,0,0)',
            tickfont: { size: 10, color: theme.muted },
            rangemode: 'tozero',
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
