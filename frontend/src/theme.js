import { useEffect, useState } from 'react'

// Fixed slot order — every chart colors a category the same way, and a
// filter never repaints the survivors.
export const CATEGORY_ORDER = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports',
  'Beauty',
]

export const REGION_ORDER = ['West', 'South', 'Midwest', 'Northeast']

// Chart chrome + single-hue accent, one set per color scheme. Values follow
// the validated reference palette from the dataviz method: every chart here
// encodes one measure, so color is a single blue with a receding "dimmed"
// step for marks outside the current selection — identity never rides on hue.
export const THEMES = {
  light: {
    page: '#f9f9f7',
    surface: '#fcfcfb',
    ink: '#0b0b0b',
    ink2: '#52514e',
    muted: '#898781',
    grid: '#e1e0d9',
    axis: '#c3c2b7',
    border: 'rgba(11,11,11,0.10)',
    accent: '#2a78d6',
    accentDim: '#b7d3f6',
    tooltipBg: '#fcfcfb',
    // Categorical slots 1–5 (blue, aqua, yellow, green, violet), light steps.
    series: ['#2a78d6', '#1baf7a', '#eda100', '#008300', '#4a3aa7'],
    // Sequential blue ramp (magnitude): near-zero recedes toward the surface.
    mapScale: [
      [0, '#cde2fb'],
      [0.25, '#9ec5f4'],
      [0.5, '#5598e7'],
      [0.75, '#256abf'],
      [1, '#0d366b'],
    ],
  },
  dark: {
    page: '#0d0d0d',
    surface: '#1a1a19',
    ink: '#ffffff',
    ink2: '#c3c2b7',
    muted: '#898781',
    grid: '#2c2c2a',
    axis: '#383835',
    border: 'rgba(255,255,255,0.10)',
    accent: '#3987e5',
    accentDim: '#184f95',
    tooltipBg: '#242423',
    // Same five slots stepped for the dark surface.
    series: ['#3987e5', '#199e70', '#c98500', '#008300', '#9085e9'],
    // Same ramp stepped for the dark surface: dark = near zero, bright = high.
    mapScale: [
      [0, '#0d366b'],
      [0.25, '#184f95'],
      [0.5, '#1c5cab'],
      [0.75, '#3987e5'],
      [1, '#86b6ef'],
    ],
  },
}

export const colorForCategory = (theme, category) => {
  const i = CATEGORY_ORDER.indexOf(category)
  return i === -1 ? theme.accent : theme.series[i]
}

// De-emphasis tint for marks outside the current selection: the category's
// own hue at low alpha, so identity survives dimming.
export const dimmed = (hex, alpha = 0.25) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

// Blend two hex colors (t=0 → a, t=1 → b); used to derive lighter child
// shades of a parent sector's hue in hierarchy charts.
export const mix = (a, b, t) => {
  const na = parseInt(a.slice(1), 16)
  const nb = parseInt(b.slice(1), 16)
  const ch = (sh) =>
    Math.round(((na >> sh) & 255) * (1 - t) + ((nb >> sh) & 255) * t)
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}

export function useTheme() {
  const [dark, setDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return THEMES[dark ? 'dark' : 'light']
}
