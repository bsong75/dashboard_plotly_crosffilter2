import { CATEGORY_ORDER, colorForCategory } from '../theme'

// One shared legend for every category-stacked chart; labels wear text ink,
// the dot carries the identity color.
export default function Legend({ theme }) {
  return (
    <div className="legend" role="list" aria-label="Product categories">
      {CATEGORY_ORDER.map((cat) => (
        <span className="legend-item" role="listitem" key={cat}>
          <i style={{ background: colorForCategory(theme, cat) }} />
          {cat}
        </span>
      ))}
    </div>
  )
}
