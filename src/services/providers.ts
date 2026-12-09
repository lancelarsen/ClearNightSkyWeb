import type { Forecast, Location, ValueInterval } from '../domain/types'
import { combineWeatherSeries, normalizeSeries } from '../domain/intervals'

type RecordValue = Record<string, unknown>
function record(value: unknown): RecordValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('The provider returned an invalid response. Please try again.')
  return value as RecordValue
}
const geocodingCache = new Map<string, { locations: Location[]; expires: number }>()
type ReadJson = (url: string, signal?: AbortSignal) => Promise<unknown>
async function json(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(30_000)
  const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    let message = response.status === 404 ? 'Forecast coverage is unavailable for this location.' : 'The provider could not be reached. Please try again.'
    try { const body = record(await response.json()); if (typeof body.error === 'string') message = body.error } catch { /* Keep the status-based message. */ }
    throw new Error(message)
  }
  return response.json()
}
function validZone(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try { new Intl.DateTimeFormat('en', { timeZone: value }); return true } catch { return false }
}
function coordinates(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('Invalid location coordinates.')
}
export async function searchLocations(query: string, signal?: AbortSignal, readJson: ReadJson = json): Promise<Location[]> {
  const name = query.trim()
  if (name.length < 2 || name.length > 100) throw new Error('Enter a US city and state or ZIP code.')
  signal?.throwIfAborted()
  const key = name.toLowerCase(), cached = geocodingCache.get(key)
  if (cached && cached.expires > Date.now()) return cached.locations
  const data = record(await readJson(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name, countryCode: 'US', count: '10', language: 'en' })}`, signal))
  if (data.results !== undefined && !Array.isArray(data.results)) throw new Error('Location search returned an invalid response.')
  const locations: Location[] = (Array.isArray(data.results) ? data.results : []).flatMap(item => {
    const result = record(item)
    if (result.country_code !== 'US' || typeof result.name !== 'string' || typeof result.admin1 !== 'string' || typeof result.latitude !== 'number' || typeof result.longitude !== 'number' || !validZone(result.timezone) || typeof result.id !== 'number') return []
    coordinates(result.latitude, result.longitude)
    return [{ id: `place-${result.id}`, name: `${result.name}, ${result.admin1}`, latitude: result.latitude, longitude: result.longitude, timeZone: result.timezone }]
  })
  if (geocodingCache.size >= 50) geocodingCache.delete(geocodingCache.keys().next().value!)
  geocodingCache.set(key, { locations, expires: Date.now() + 86_400_000 })
  return locations
}
async function point(lat: number, lon: number, signal?: AbortSignal, readJson: ReadJson = json): Promise<RecordValue> {
  coordinates(lat, lon)
  return record(record(await readJson(`/api/nws/points?lat=${lat}&lon=${lon}`, signal)).properties)
}
export async function resolveCoordinates(latitude: number, longitude: number, signal?: AbortSignal): Promise<Location> {
  const p = await point(latitude, longitude, signal)
  if (!validZone(p.timeZone)) throw new Error('The location time zone is unavailable.')
  const relative = record(record(p.relativeLocation).properties)
  if (typeof relative.city !== 'string' || typeof relative.state !== 'string') throw new Error('The nearby place name is unavailable. Please search by city or ZIP code.')
  return { id: `gps-${latitude.toFixed(4)},${longitude.toFixed(4)}`, name: `Near ${relative.city}, ${relative.state}`, latitude, longitude, timeZone: p.timeZone }
}
function series(input: unknown, kind: 'cloud' | 'temperature' | 'wind'): ValueInterval[] {
  if (input === undefined || input === null) return []
  const data = record(input)
  if (!Array.isArray(data.values)) throw new Error('The forecast contains invalid intervals.')
  const unit = data.uom
  const supported = kind === 'cloud' ? ['wmoUnit:percent'] : kind === 'temperature' ? ['wmoUnit:degC', 'wmoUnit:degF', 'wmoUnit:K'] : ['wmoUnit:km_h-1', 'wmoUnit:m_s-1', 'wmoUnit:mi_h-1', 'wmoUnit:kn']
  if (typeof unit !== 'string' || !supported.includes(unit)) throw new Error('The forecast uses an unsupported unit.')
  const values = data.values.map(item => {
    const row = record(item)
    if (typeof row.validTime !== 'string') throw new Error('The forecast contains an invalid time interval.')
    let value = typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null
    if (value !== null) {
      if (unit === 'wmoUnit:degF') value = (value - 32) * 5 / 9
      if (unit === 'wmoUnit:K') value -= 273.15
      if (unit === 'wmoUnit:m_s-1') value *= 3.6
      if (unit === 'wmoUnit:mi_h-1') value *= 1.609344
      if (unit === 'wmoUnit:kn') value *= 1.852
    }
    return { validTime: row.validTime, value }
  })
  return normalizeSeries(values, kind === 'cloud' ? { min: 0, max: 100 } : kind === 'wind' ? { min: 0 } : {})
}
export function normalizeForecast(input: unknown, location: Location, fetchedAt = Date.now()): Forecast {
  const p = record(record(input).properties)
  const issuedAt = typeof p.updateTime === 'string' && /T.*(?:Z|[+-]\d{2}:\d{2})$/.test(p.updateTime) ? Date.parse(p.updateTime) : NaN
  if (!Number.isFinite(issuedAt)) throw new Error('The forecast issue time is unavailable.')
  // This supporting track may be absent or malformed without losing the sky forecast.
  let precipitation: ValueInterval[] = []
  try { precipitation = series(p.probabilityOfPrecipitation, 'cloud') } catch { /* Display unknown. */ }
  const intervals = combineWeatherSeries(series(p.skyCover, 'cloud'), series(p.temperature, 'temperature'), series(p.windSpeed, 'wind'), precipitation)
  if (!intervals.length) throw new Error('NWS has no cloud-cover forecast for this location yet. Please try again later.')
  return { location, intervals, issuedAt, fetchedAt, source: 'NWS' }
}
export async function fetchForecast(location: Location, signal?: AbortSignal, readJson: ReadJson = json): Promise<Forecast> {
  const p = await point(location.latitude, location.longitude, signal, readJson)
  if (typeof p.gridId !== 'string' || !/^[A-Z]{3}$/.test(p.gridId) || !Number.isInteger(p.gridX) || !Number.isInteger(p.gridY) || !validZone(p.timeZone)) throw new Error('NWS forecast coverage is unavailable for this location.')
  const body = await readJson(`/api/nws/grid?office=${p.gridId}&x=${p.gridX}&y=${p.gridY}`, signal)
  return normalizeForecast(body, { ...location, timeZone: p.timeZone })
}
