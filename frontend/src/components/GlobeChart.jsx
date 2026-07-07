import { useEffect, useRef } from 'react'
import Globe from 'globe.gl'
import countries from '../assets/countries.json'
import { dimmed } from '../theme'

// Interior centroids per state (lat, lng).
export const STATE_COORDS = {
  AL: [32.8, -86.8], AK: [64.0, -152.0], AZ: [34.2, -111.6], AR: [34.8, -92.4],
  CA: [37.2, -119.3], CO: [39.0, -105.5], CT: [41.6, -72.7], DE: [39.0, -75.5],
  DC: [38.9, -77.0], FL: [28.6, -82.4], GA: [32.6, -83.4], HI: [20.3, -156.4],
  ID: [44.4, -114.6], IL: [40.0, -89.2], IN: [39.9, -86.3], IA: [42.0, -93.5],
  KS: [38.5, -98.4], KY: [37.5, -85.3], LA: [31.0, -92.0], ME: [45.4, -69.2],
  MD: [39.0, -76.8], MA: [42.3, -71.8], MI: [44.3, -85.4], MN: [46.3, -94.3],
  MS: [32.7, -89.7], MO: [38.4, -92.5], MT: [47.0, -109.6], NE: [41.5, -99.8],
  NV: [39.3, -116.6], NH: [43.7, -71.6], NJ: [40.2, -74.7], NM: [34.4, -106.1],
  NY: [42.9, -75.5], NC: [35.5, -79.4], ND: [47.4, -100.5], OH: [40.3, -82.8],
  OK: [35.6, -97.5], OR: [43.9, -120.6], PA: [40.9, -77.8], RI: [41.7, -71.6],
  SC: [33.9, -80.9], SD: [44.4, -100.2], TN: [35.9, -86.4], TX: [31.5, -99.3],
  UT: [39.3, -111.7], VT: [44.1, -72.7], VA: [37.5, -78.9], WA: [47.4, -120.4],
  WV: [38.6, -80.6], WI: [44.6, -89.7], WY: [43.0, -107.6],
}

// One fictional fulfillment hub per census region; arcs fan out from here.
export const HUBS = {
  West: { name: 'Reno hub', lat: 39.5, lng: -119.8 },
  South: { name: 'Dallas hub', lat: 32.8, lng: -96.8 },
  Midwest: { name: 'Chicago hub', lat: 41.9, lng: -87.6 },
  Northeast: { name: 'Newark hub', lat: 40.7, lng: -74.2 },
}

export default function GlobeChart({
  rows, // [{key: stateCode, value: orderCount}]
  regionOf, // Map state → region
  selected, // selected state codes
  theme,
  onToggle,
  view, // optional {lat, lng, altitude}: camera flies here when it changes
}) {
  const containerRef = useRef(null)
  const globeRef = useRef(null)
  const onToggleRef = useRef(onToggle)
  onToggleRef.current = onToggle

  // One-time setup: scene, land polygons, camera, resize handling.
  useEffect(() => {
    const el = containerRef.current
    const globe = Globe()(el)
    globeRef.current = globe

    globe
      .globeImageUrl(null)
      .showAtmosphere(true)
      .atmosphereAltitude(0.12)
      .showGraticules(true)
      .polygonsData(countries.features)
      .polygonAltitude(0.005)
      .polygonSideColor(() => 'rgba(0,0,0,0)')
      .pointLabel(
        (d) => `<b>${d.state}</b><br/>${d.count.toLocaleString()} orders`,
      )
      .onPointClick((d) => onToggleRef.current(d.state))
      .arcLabel(
        (d) =>
          `${d.hub} → <b>${d.state}</b><br/>${d.count.toLocaleString()} orders`,
      )
      .arcDashLength(0.45)
      .arcDashGap(0.6)
      .arcDashAnimateTime(3500)
      .arcAltitudeAutoScale(0.35)
      .labelSize(1.1)
      .labelDotRadius(0.35)
      .labelsData(Object.values(HUBS).map((h) => ({ ...h, text: h.name })))
      .labelText('text')
      .pointOfView({ lat: 39, lng: -98, altitude: 1.4 }, 0)

    globe.controls().autoRotate = false

    const resize = () =>
      globe.width(el.clientWidth).height(el.clientHeight)
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    return () => {
      ro.disconnect()
      globe._destructor()
    }
  }, [])

  // Camera flight when the requested view changes (scrollytelling steps).
  useEffect(() => {
    const globe = globeRef.current
    if (globe && view) globe.pointOfView(view, 1400)
  }, [view])

  // Data + theme pass: colors and layer data.
  useEffect(() => {
    const globe = globeRef.current
    if (!globe) return

    const dark = theme.page === '#0d0d0d'
    const max = Math.max(...rows.map((r) => r.value), 1)
    const hasSelection = selected.length > 0
    const isOn = (s) => !hasSelection || selected.includes(s)

    const points = []
    const arcs = []
    for (const r of rows) {
      const coords = STATE_COORDS[r.key]
      const hub = HUBS[regionOf.get(r.key)]
      if (!coords || r.value <= 0) continue
      const on = isOn(r.key)
      points.push({
        state: r.key,
        count: r.value,
        lat: coords[0],
        lng: coords[1],
        on,
      })
      if (hub) {
        arcs.push({
          state: r.key,
          hub: hub.name,
          count: r.value,
          startLat: hub.lat,
          startLng: hub.lng,
          endLat: coords[0],
          endLng: coords[1],
          on,
        })
      }
    }

    globe
      .backgroundColor(theme.page)
      .atmosphereColor(theme.accent)
      .polygonCapColor(() => (dark ? '#242423' : '#f0efec'))
      .polygonStrokeColor(() => (dark ? '#383835' : '#c3c2b7'))
      .labelColor(() => theme.muted)
      .pointsData(points)
      .pointRadius(0.55)
      .pointAltitude((d) => 0.015 + (d.count / max) * 0.3)
      .pointColor((d) => (d.on ? theme.accent : dimmed(theme.accent, 0.25)))
      .arcsData(arcs)
      .arcStroke((d) => 0.12 + Math.sqrt(d.count / max) * 0.5)
      .arcColor((d) =>
        d.on
          ? [dimmed(theme.accent, 0.15), theme.accent]
          : [dimmed(theme.accent, 0.05), dimmed(theme.accent, 0.2)],
      )

    globe.globeMaterial().color.set(dark ? '#10151f' : '#dfe9f6')
  }, [rows, regionOf, selected, theme])

  return <div ref={containerRef} className="globe-canvas" />
}
