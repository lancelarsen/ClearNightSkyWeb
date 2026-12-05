import type { CatalogResponse } from '../domain/catalog-sources'

let saved: CatalogResponse | null = null
let savedAt = 0
let pending: Promise<CatalogResponse> | null = null

const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const instant = (value: unknown): value is number => finite(value) && Math.abs(value) <= 8.64e15
const optionalText = (value: unknown) => value === undefined || (typeof value === 'string' && value.length <= 1000)
const interval = (value: unknown) => record(value) && instant(value.start) && instant(value.end) && value.end >= value.start
const links = (value: unknown) => Array.isArray(value) && value.length <= 10 && value.every(link => record(link)
  && typeof link.label === 'string' && typeof link.url === 'string' && link.url.startsWith('https://'))
function validResponse(value: unknown): value is CatalogResponse {
  if (!record(value) || value.schemaVersion !== 1 || !record(value.catalog) || !Array.isArray(value.sources)) return false
  const data = value.catalog
  return typeof data.version === 'string' && interval(data.meteorCoverage)
    && (data.meteorCoverageIntervals === undefined || (Array.isArray(data.meteorCoverageIntervals) && data.meteorCoverageIntervals.every(interval)))
    && Array.isArray(data.deepSky) && data.deepSky.length <= 20_000 && data.deepSky.every(target => record(target)
      && typeof target.id === 'string' && typeof target.name === 'string' && ['galaxy', 'nebula', 'cluster'].includes(String(target.kind))
      && finite(target.raHours) && target.raHours >= 0 && target.raHours < 24 && finite(target.decDegrees) && Math.abs(target.decDegrees) <= 90
      && (target.magnitude == null || finite(target.magnitude)) && optionalText(target.equipmentNote) && optionalText(target.description)
      && (target.angularSizeArcmin === undefined || (Array.isArray(target.angularSizeArcmin) && target.angularSizeArcmin.length === 2 && target.angularSizeArcmin.every(finite)))
      && links(target.sources))
    && Array.isArray(data.meteors) && data.meteors.length <= 500 && data.meteors.every(shower => record(shower)
      && typeof shower.id === 'string' && typeof shower.name === 'string' && interval(shower.active)
      && (shower.peak === undefined || interval(shower.peak)) && ['hour', 'day', 'range', 'date-range', 'unknown'].includes(String(shower.peakPrecision))
      && (shower.radiant === undefined || (record(shower.radiant) && finite(shower.radiant.raHours) && finite(shower.radiant.decDegrees) && shower.radiant.epoch === 'J2000'))
      && links(shower.sources))
    && value.sources.length <= 2 && value.sources.every(source => record(source)
      && ['openngc', 'imo'].includes(String(source.id)) && ['live', 'cached', 'bundled', 'unavailable'].includes(String(source.status))
      && typeof source.stale === 'boolean' && finite(source.recordCount) && source.recordCount >= 0
      && (source.fetchedAt === null || instant(source.fetchedAt)) && (source.checkedAt === null || instant(source.checkedAt))
      && typeof source.sourceUrl === 'string' && Array.isArray(source.coverage) && source.coverage.every(interval))
}

/** One shared request, hourly at most. Server refreshes source data independently. */
export function fetchSkyCatalog(): Promise<CatalogResponse> {
  if (saved && Date.now() - savedAt < 60 * 60_000) return Promise.resolve(saved)
  if (pending) return pending
  pending = (async () => {
    const response = await fetch('/api/astronomy/catalog', { signal: AbortSignal.timeout(35_000) })
    if (!response.ok) throw new Error('Sky sources are unavailable.')
    const data: unknown = await response.json()
    if (!validResponse(data)) throw new Error('Sky sources returned unsupported data.')
    saved = data
    savedAt = Date.now()
    return data
  })().finally(() => { pending = null })
  return pending
}
