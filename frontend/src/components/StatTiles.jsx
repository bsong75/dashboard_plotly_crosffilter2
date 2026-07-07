const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const num = new Intl.NumberFormat('en-US')

export default function StatTiles({ totals, totalRecords }) {
  const aov = totals.orders > 0 ? totals.revenue / totals.orders : 0
  const share =
    totalRecords > 0 ? Math.round((totals.orders / totalRecords) * 100) : 0

  const tiles = [
    { label: 'Orders', value: num.format(totals.orders) },
    { label: 'Revenue', value: money.format(totals.revenue) },
    { label: 'Avg order value', value: money.format(aov) },
    { label: 'Of all orders', value: `${share}%` },
  ]

  return (
    <div className="tiles">
      {tiles.map((t) => (
        <div className="tile" key={t.label}>
          <span className="tile-label">{t.label}</span>
          <span className="tile-value">{t.value}</span>
        </div>
      ))}
    </div>
  )
}
