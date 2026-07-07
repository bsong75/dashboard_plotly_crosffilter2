import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG } from '../plotlyTheme'
import { categoryRegionHierarchy } from '../hierarchy'

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

export default function TreemapChart({ records, theme }) {
  const h = useMemo(
    () => categoryRegionHierarchy(records, theme),
    [records, theme],
  )

  return (
    <Plot
      data={[
        {
          type: 'treemap',
          ids: h.ids,
          labels: h.labels,
          parents: h.parents,
          values: h.values,
          branchvalues: 'total',
          marker: { colors: h.colors, line: { color: theme.surface, width: 2 } },
          textfont: { family: FONT, size: 12 },
          pathbar: { visible: false },
          hovertemplate: '%{label}<br><b>%{value:$,.0f}</b> revenue<extra></extra>',
        },
      ]}
      layout={{
        autosize: true,
        margin: { l: 8, r: 8, t: 8, b: 8 },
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
