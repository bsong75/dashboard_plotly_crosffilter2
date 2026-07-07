import { useMemo } from 'react'
import Plot from './Plot'
import { BASE_CONFIG } from '../plotlyTheme'

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

export default function USMap({ group, selected, version, theme, onToggle }) {
  const rows = useMemo(() => group.all(), [group, version])

  // Magnitude rides on the sequential fill, so selection is marked with an
  // accent outline instead of repainting the choropleth.
  const isSelected = (code) => selected.includes(code)

  return (
    <Plot
      data={[
        {
          type: 'choropleth',
          locationmode: 'USA-states',
          locations: rows.map((r) => r.key),
          z: rows.map((r) => r.value),
          zmin: 0,
          colorscale: theme.mapScale,
          marker: {
            line: {
              color: rows.map((r) =>
                isSelected(r.key) ? theme.accent : theme.surface,
              ),
              width: rows.map((r) => (isSelected(r.key) ? 2 : 0.75)),
            },
          },
          hovertemplate: '%{location}<br><b>%{z}</b> orders<extra></extra>',
          colorbar: {
            thickness: 8,
            len: 0.7,
            x: 1.02,
            outlinewidth: 0,
            tickfont: { family: FONT, size: 11, color: theme.muted },
          },
        },
      ]}
      layout={{
        autosize: true,
        margin: { l: 0, r: 0, t: 0, b: 0 },
        paper_bgcolor: theme.surface,
        font: { family: FONT, size: 12, color: theme.muted },
        geo: {
          scope: 'usa',
          bgcolor: theme.surface,
          showlakes: false,
          subunitcolor: theme.surface,
        },
        hoverlabel: {
          bgcolor: theme.tooltipBg,
          bordercolor: theme.border,
          font: { family: FONT, size: 12, color: theme.ink },
        },
      }}
      config={BASE_CONFIG}
      onClick={(e) => {
        const p = e && e.points && e.points[0]
        if (p && p.location) onToggle(p.location)
      }}
      useResizeHandler
      className="plot"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
