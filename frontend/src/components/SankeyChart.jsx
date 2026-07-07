import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG } from '../plotlyTheme'
import {
  CATEGORY_ORDER,
  REGION_ORDER,
  colorForCategory,
  dimmed,
} from '../theme'

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

export default function SankeyChart({ records, theme }) {
  const { source, target, value, linkColor } = useMemo(() => {
    const flows = new Map() // "regionIdx/catIdx" → revenue
    for (const r of records) {
      const ri = REGION_ORDER.indexOf(r.region)
      const ci = CATEGORY_ORDER.indexOf(r.category)
      if (ri === -1 || ci === -1) continue
      const key = `${ri}/${ci}`
      flows.set(key, (flows.get(key) || 0) + r.amount)
    }

    const source = []
    const target = []
    const value = []
    const linkColor = []
    for (const [key, v] of flows) {
      const [ri, ci] = key.split('/').map(Number)
      source.push(ri)
      target.push(REGION_ORDER.length + ci)
      value.push(v)
      // Links wear the destination category's hue at low alpha.
      linkColor.push(dimmed(colorForCategory(theme, CATEGORY_ORDER[ci]), 0.3))
    }
    return { source, target, value, linkColor }
  }, [records, theme])

  return (
    <Plot
      data={[
        {
          type: 'sankey',
          orientation: 'h',
          node: {
            label: [...REGION_ORDER, ...CATEGORY_ORDER],
            color: [
              ...REGION_ORDER.map(() => theme.muted),
              ...CATEGORY_ORDER.map((c) => colorForCategory(theme, c)),
            ],
            pad: 14,
            thickness: 12,
            line: { width: 0 },
            hovertemplate: '%{label}<br><b>%{value:$,.0f}</b> revenue<extra></extra>',
          },
          link: {
            source,
            target,
            value,
            color: linkColor,
            hovertemplate:
              '%{source.label} → %{target.label}<br><b>%{value:$,.0f}</b> revenue<extra></extra>',
          },
        },
      ]}
      layout={{
        autosize: true,
        margin: { l: 8, r: 8, t: 16, b: 16 },
        paper_bgcolor: theme.surface,
        font: { family: FONT, size: 12, color: theme.ink2 },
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
