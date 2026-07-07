export const BASE_CONFIG = {
  displayModeBar: false,
  responsive: true,
}

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

// Shared recessive chrome: hairline grid, muted axis ink, no legend (every
// chart is single-series; the card title names it).
export function makeLayout(theme, overrides = {}) {
  const { xaxis, yaxis, ...rest } = overrides
  return {
    autosize: true,
    margin: { l: 8, r: 8, t: 8, b: 32 },
    paper_bgcolor: theme.surface,
    plot_bgcolor: theme.surface,
    font: { family: FONT, size: 12, color: theme.muted },
    showlegend: false,
    bargap: 0.25,
    hoverlabel: {
      bgcolor: theme.tooltipBg,
      bordercolor: theme.border,
      font: { family: FONT, size: 12, color: theme.ink },
    },
    xaxis: {
      fixedrange: true,
      gridcolor: theme.grid,
      linecolor: theme.axis,
      ticks: '',
      zeroline: false,
      automargin: true,
      ...xaxis,
    },
    yaxis: {
      fixedrange: true,
      gridcolor: theme.grid,
      linecolor: theme.axis,
      ticks: '',
      zeroline: false,
      automargin: true,
      ...yaxis,
    },
    ...rest,
  }
}

// Plotly dims unselected points on its own after a box select; we render
// selection state through marker colors instead, so pin both opacities.
export const NO_NATIVE_DIMMING = {
  selected: { marker: { opacity: 1 } },
  unselected: { marker: { opacity: 1 } },
}
