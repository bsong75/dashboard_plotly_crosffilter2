import { CATEGORY_ORDER, REGION_ORDER, colorForCategory, mix } from './theme'

// Category → region revenue hierarchy in the shape plotly's sunburst and
// treemap traces share. Children are lighter shades of the parent hue; the
// fixed region order keeps shades stable, they carry no meaning of their own.
export function categoryRegionHierarchy(records, theme) {
  const sums = new Map() // "cat" and "cat/region" → revenue
  for (const r of records) {
    sums.set(r.category, (sums.get(r.category) || 0) + r.amount)
    const key = `${r.category}/${r.region}`
    sums.set(key, (sums.get(key) || 0) + r.amount)
  }

  const ids = []
  const labels = []
  const parents = []
  const values = []
  const colors = []
  for (const cat of CATEGORY_ORDER) {
    if (!sums.has(cat)) continue
    const color = colorForCategory(theme, cat)
    ids.push(cat)
    labels.push(cat)
    parents.push('')
    values.push(sums.get(cat))
    colors.push(color)
    REGION_ORDER.forEach((region, i) => {
      const v = sums.get(`${cat}/${region}`)
      if (!v) return
      ids.push(`${cat}/${region}`)
      labels.push(region)
      parents.push(cat)
      values.push(v)
      colors.push(mix(color, theme.surface, 0.25 + i * 0.15))
    })
  }
  return { ids, labels, parents, values, colors }
}
