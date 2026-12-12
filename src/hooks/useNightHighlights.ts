import { useEffect, useMemo, useState } from 'react'
import { buildNightHighlights, type SkyCatalog } from '../domain/night-highlights'
import type { CatalogResponse } from '../domain/catalog-sources'
import { groupNightHighlights } from '../domain/shared-highlights'
import { GREEN_CLOUD_COVER_MAX } from '../domain/recommendations'
import type { Location, Night, TimeInterval } from '../domain/types'
import type { HighlightConditions } from '../domain/target-selection'
import { fetchSkyCatalog } from '../services/astronomy-catalog'

const emptyCatalog: SkyCatalog = { version: 'unavailable', deepSky: [], meteors: [], meteorCoverage: { start: 0, end: 0 } }
function coalesce(spans: TimeInterval[]): TimeInterval[] {
  const result: TimeInterval[] = []
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    const last = result.at(-1)
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end)
    else result.push({ start: span.start, end: span.end })
  }
  return result
}

export function useNightHighlights(nights: Night[], location: Location | null, refreshKey?: number) {
  const [data, setData] = useState<CatalogResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const enabled = !!location
  useEffect(() => {
    if (!enabled) return
    let active = true
    const refresh = () => {
      if (document.visibilityState === 'hidden') return
      void fetchSkyCatalog().then(value => { if (active) { setData(value); setFailed(false) } })
        .catch(() => { if (active) setFailed(true) })
    }
    refresh()
    const timer = window.setInterval(refresh, 60 * 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [enabled, refreshKey])
  // Coalescing avoids recalculation merely because the clock splits an unchanged weather interval.
  const skyRequest = location ? JSON.stringify({ latitude: location.latitude, longitude: location.longitude, timeZone: location.timeZone,
    nights: nights.map(night => ({ date: night.date, darkness: night.darkness, darkIntervals: night.astronomicalDarkIntervals ?? night.darkIntervals,
      conditions: { green: coalesce(night.rows.filter(row => row.isDark && row.end > row.start && row.cloudCover !== null && Number.isFinite(row.cloudCover) && row.cloudCover >= 0 && row.cloudCover <= GREEN_CLOUD_COVER_MAX)),
        moonless: coalesce(night.moonHorizonIntervals.filter(span => span.aboveHorizon === false)) } })) }) : null
  const catalog = data?.catalog ?? emptyCatalog
  const grouped = useMemo(() => {
    if (!skyRequest) return { shared: [], nights: [] }
    const request = JSON.parse(skyRequest) as Pick<Location, 'latitude' | 'longitude' | 'timeZone'> & {
      nights: (Pick<Night, 'date' | 'darkness' | 'darkIntervals'> & { conditions: HighlightConditions })[]
    }
    const visible = request.nights
      .filter(night => night.conditions.green.length > 0)
      .map(night => buildNightHighlights(request, night, catalog, night.conditions))
    // "Across All Days" only applies when every forecast night has clear sky.
    return visible.length === request.nights.length ? groupNightHighlights(visible) : { shared: [], nights: visible }
  }, [skyRequest, catalog])
  return { ...grouped, sources: data?.sources ?? [], sourceFailed: failed, loading: enabled && !data && !failed }
}
