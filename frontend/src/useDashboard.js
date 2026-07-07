import { useEffect, useMemo, useReducer, useState } from 'react'
import crossfilter from 'crossfilter2'

export const AMOUNT_BIN = 25

const DAY_MS = 24 * 60 * 60 * 1000
const dayFloor = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

// One crossfilter instance drives the whole dashboard. Every chart renders
// from a group on its own dimension — crossfilter groups exclude their own
// dimension's filter, so each chart always shows its full axis with counts
// reflecting the *other* charts' selections (the classic crossfilter linkage).
// Mutating a filter bumps `version`, which re-renders every chart.
export function useDashboard() {
  const [records, setRecords] = useState(null)
  const [error, setError] = useState(null)
  const [version, bump] = useReducer((v) => v + 1, 0)
  const [filters, setFilters] = useState({
    date: null, // [msLo, msHi)
    categories: [], // selected category names
    regions: [],
    states: [], // two-letter state codes
    amount: null, // [binLo, binHi) in dollars
  })

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => {
        if (!r.ok) throw new Error(`API responded ${r.status}`)
        return r.json()
      })
      .then((rows) =>
        setRecords(rows.map((r) => ({ ...r, day: dayFloor(r.date) }))),
      )
      .catch((e) => setError(e.message))
  }, [])

  const store = useMemo(() => {
    if (!records) return null
    const cf = crossfilter(records)
    const dims = {
      day: cf.dimension((d) => d.day),
      category: cf.dimension((d) => d.category),
      region: cf.dimension((d) => d.region),
      state: cf.dimension((d) => d.state),
      amount: cf.dimension(
        (d) => Math.floor(d.amount / AMOUNT_BIN) * AMOUNT_BIN,
      ),
    }
    // Bin values become {category: count} objects so stacked charts can show
    // the category breakdown inside every bar.
    const perCategory = (group) =>
      group.reduce(
        (p, d) => ((p[d.category] = (p[d.category] || 0) + 1), p),
        (p, d) => ((p[d.category] -= 1), p),
        () => ({}),
      )

    return {
      cf,
      dims,
      groups: {
        ordersByDay: perCategory(dims.day.group()),
        revenueByCategory: dims.category.group().reduceSum((d) => d.amount),
        ordersByRegion: perCategory(dims.region.group()),
        ordersByState: dims.state.group(),
        ordersByAmount: perCategory(dims.amount.group()),
        totals: cf
          .groupAll()
          .reduce(
            (p, d) => ((p.orders += 1), (p.revenue += d.amount), p),
            (p, d) => ((p.orders -= 1), (p.revenue -= d.amount), p),
            () => ({ orders: 0, revenue: 0 }),
          ),
      },
    }
  }, [records])

  const actions = useMemo(() => {
    if (!store) return null
    const { dims } = store

    const applyList = (dim, list) =>
      list.length === 0
        ? dim.filter(null)
        : dim.filterFunction((v) => list.includes(v))

    const toggle = (list) => (name) =>
      list.includes(name) ? list.filter((c) => c !== name) : [...list, name]

    return {
      setDateRange(range) {
        range ? dims.day.filterRange(range) : dims.day.filter(null)
        setFilters((f) => ({ ...f, date: range }))
        bump()
      },
      toggleCategory(name) {
        const next = toggle(filters.categories)(name)
        applyList(dims.category, next)
        setFilters((f) => ({ ...f, categories: next }))
        bump()
      },
      toggleRegion(name) {
        const next = toggle(filters.regions)(name)
        applyList(dims.region, next)
        setFilters((f) => ({ ...f, regions: next }))
        bump()
      },
      toggleState(code) {
        const next = toggle(filters.states)(code)
        applyList(dims.state, next)
        setFilters((f) => ({ ...f, states: next }))
        bump()
      },
      clearStates() {
        dims.state.filter(null)
        setFilters((f) => ({ ...f, states: [] }))
        bump()
      },
      clearCategories() {
        dims.category.filter(null)
        setFilters((f) => ({ ...f, categories: [] }))
        bump()
      },
      clearRegions() {
        dims.region.filter(null)
        setFilters((f) => ({ ...f, regions: [] }))
        bump()
      },
      setAmountRange(range) {
        range ? dims.amount.filterRange(range) : dims.amount.filter(null)
        setFilters((f) => ({ ...f, amount: range }))
        bump()
      },
      clearAll() {
        Object.values(dims).forEach((dim) => dim.filter(null))
        setFilters({
          date: null,
          categories: [],
          regions: [],
          states: [],
          amount: null,
        })
        bump()
      },
    }
  }, [store, filters.categories, filters.regions, filters.states])

  const hasFilters =
    !!filters.date ||
    filters.categories.length > 0 ||
    filters.regions.length > 0 ||
    filters.states.length > 0 ||
    !!filters.amount

  return {
    loading: !records && !error,
    error,
    store,
    filters,
    hasFilters,
    version,
    actions,
    totalRecords: records ? records.length : 0,
  }
}

export { DAY_MS }
