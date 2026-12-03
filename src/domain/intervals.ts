import type { TimeInterval, ValueInterval, WeatherInterval } from './types'
import { DAY, HOUR, MINUTE } from './time'

/** NWS durations use fixed days/hours/minutes/seconds; calendar months are not guessed. */
export function parseDuration(value: string): number | null {
  const match = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(value)
  if (!match || !match.slice(1).some(Boolean) || value.endsWith('T')) return null
  const duration = Number(match[1] ?? 0) * DAY + Number(match[2] ?? 0) * HOUR
    + Number(match[3] ?? 0) * MINUTE + Number(match[4] ?? 0) * 1000
  return Number.isFinite(duration) && duration > 0 ? duration : null
}

function parseInstant(value: string): number {
  // An offset is mandatory: Date.parse must not silently use the browser's zone.
  if (!/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return NaN
  return Date.parse(value)
}

export function parseValidTime(value: string): TimeInterval | null {
  const parts = value.split('/')
  if (parts.length !== 2) return null
  const start = parseInstant(parts[0])
  const duration = parts[1].startsWith('P') ? parseDuration(parts[1]) : null
  const end = parts[1].startsWith('P') ? start + (duration ?? NaN) : parseInstant(parts[1])
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null
}

export function normalizeSeries(
  values: readonly { validTime: string; value: unknown }[],
  bounds: { min?: number; max?: number } = {},
): ValueInterval[] {
  const series = values.flatMap(item => {
    const interval = parseValidTime(item.validTime)
    if (!interval) return []
    const n = item.value
    const value = typeof n === 'number' && Number.isFinite(n)
      && n >= (bounds.min ?? -Infinity) && n <= (bounds.max ?? Infinity) ? n : null
    return [{ ...interval, value }]
  })
  const edges = [...new Set(series.flatMap(item => [item.start, item.end]))].sort((a, b) => a - b)
  return edges.slice(0, -1).map((start, index) => ({
    start, end: edges[index + 1], value: valueAt(series, start),
  }))
}

/** Ambiguous overlapping values become unknown instead of arbitrary order-dependent weather. */
export function valueAt(series: readonly ValueInterval[], instant: number): number | null {
  const active = series.filter(item => item.start <= instant && instant < item.end)
  if (!active.length || active.some(item => item.value === null)) return null
  const value = active[0].value
  return active.every(item => item.value === value) ? value : null
}

export function combineWeatherSeries(
  clouds: readonly ValueInterval[], temperatures: readonly ValueInterval[], winds: readonly ValueInterval[],
  precipitation: readonly ValueInterval[] = [],
): WeatherInterval[] {
  // Cloud coverage owns the usable horizon; comfort-only series cannot invent forecast sky data.
  if (!clouds.length) return []
  const start = Math.min(...clouds.map(x => x.start)), end = Math.max(...clouds.map(x => x.end))
  const edges = new Set([start, end])
  for (const item of [...clouds, ...temperatures, ...winds, ...precipitation]) {
    if (item.start > start && item.start < end) edges.add(item.start)
    if (item.end > start && item.end < end) edges.add(item.end)
  }
  for (let hour = Math.ceil(start / HOUR) * HOUR; hour < end; hour += HOUR) edges.add(hour)
  const sorted = [...edges].sort((a, b) => a - b)
  return sorted.slice(0, -1).map((s, i) => ({
    start: s, end: sorted[i + 1], cloudCover: valueAt(clouds, s),
    temperatureC: valueAt(temperatures, s), windSpeedKmh: valueAt(winds, s),
    precipitationProbability: valueAt(precipitation, s),
  }))
}
