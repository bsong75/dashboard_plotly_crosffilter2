export default function ChartCard({
  title,
  hint,
  active,
  onClear,
  className,
  children,
}) {
  return (
    <section className={className ? `card ${className}` : 'card'}>
      <header className="card-head">
        <div>
          <h2>{title}</h2>
          <p className="hint">{hint}</p>
        </div>
        {active && (
          <button className="chip" onClick={onClear}>
            filtered ✕
          </button>
        )}
      </header>
      <div className="card-body">{children}</div>
    </section>
  )
}
