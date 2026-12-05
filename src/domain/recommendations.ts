import { astronomy, type AstronomyProvider } from './astronomy'
import { addCalendarDays, HOUR, localDate, MINUTE, nightBounds, observingDate } from './time'
import type { Forecast, ForecastOutlook, ForecastRow, MoonTimeline, Night, TimeInterval, ViewingWindow, WeatherInterval } from './types'

export const RECOMMENDATION_RULES = {
  minimumMinutes: 120,
  maximumCloudCover: 25,
  darkerMaximumCloudCover: 10,
  darkerMaximumIllumination: 0.25,
  alternativeMaximumCloudCover: 50,
  alternativeMinimumMinutes: 30,
  moonlightWeight: 10,
} as const

function validNumber(value: number | null | undefined, min = -Infinity, max = Infinity): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : null
}

function weatherAt(intervals: readonly WeatherInterval[], instant: number): Omit<WeatherInterval, 'start' | 'end'> {
  const active = intervals.filter(item => item.start <= instant && instant < item.end)
  const consistent = (key: 'cloudCover' | 'temperatureC' | 'windSpeedKmh' | 'precipitationProbability', min?: number, max?: number) => {
    if (!active.length) return null
    const values = active.map(item => validNumber(item[key], min, max))
    return values.every(value => value === values[0]) ? values[0] : null
  }
  return {
    cloudCover: consistent('cloudCover', 0, 100),
    temperatureC: consistent('temperatureC'),
    windSpeedKmh: consistent('windSpeedKmh', 0),
    precipitationProbability: consistent('precipitationProbability', 0, 100),
  }
}

function rowsForNight(forecast: Forecast, bounds: TimeInterval, darkIntervals: TimeInterval[], now: number, sky: AstronomyProvider): ForecastRow[] {
  const start = bounds.start
  const edges = new Set([start, bounds.end])
  if (now > start && now < bounds.end) edges.add(now)
  for (const interval of [...forecast.intervals, ...darkIntervals]) {
    for (const edge of [interval.start, interval.end]) if (edge > start && edge < bounds.end) edges.add(edge)
  }
  for (let hour = Math.ceil(start / HOUR) * HOUR; hour < bounds.end; hour += HOUR) edges.add(hour)
  let transitionsAvailable = true
  try {
    for (const edge of sky.moonTransitions(forecast.location, { start, end: bounds.end })) {
      if (edge > start && edge < bounds.end) edges.add(edge)
    }
  } catch { transitionsAvailable = false }
  const sorted = [...edges].sort((a, b) => a - b)
  return sorted.slice(0, -1).map((s, index) => {
    const end = sorted[index + 1], middle = (s + end) / 2
    const weather = weatherAt(forecast.intervals, middle)
    const isDark = darkIntervals.some(interval => interval.start <= middle && middle < interval.end)
    let moonAltitude: number | null = null, moonIllumination: number | null = null
    try {
      if (!transitionsAvailable) throw new Error('Moon transitions are unavailable.')
      const moon = sky.moon(forecast.location, middle)
      moonAltitude = validNumber(moon.altitude, -90, 90)
      moonIllumination = validNumber(moon.illumination, 0, 1)
    } catch { /* No astronomical values are substituted on failure. */ }
    const isDarker = isDark && weather.cloudCover !== null && weather.cloudCover <= RECOMMENDATION_RULES.darkerMaximumCloudCover
      && moonAltitude !== null && moonIllumination !== null
      && (moonAltitude < 0 || moonIllumination < RECOMMENDATION_RULES.darkerMaximumIllumination)
    return { start: s, end, ...weather, isDark, moonAltitude, moonIllumination, isDarker }
  })
}

function eligible(row: ForecastRow, maximumCloudCover: number): boolean {
  return row.isDark && row.cloudCover !== null && row.cloudCover <= maximumCloudCover
    && row.moonAltitude !== null && row.moonIllumination !== null
}

/** Maximal continuous intervals; unknown data and failed astronomy break continuity. */
export function selectWindows(rows: readonly ForecastRow[], nightDate: string, kind: 'good' | 'darker' | 'alternative' = 'good'): ViewingWindow[] {
  const groups: ForecastRow[][] = []
  let current: ForecastRow[] = []
  const allowed = (row: ForecastRow) => kind === 'darker' ? row.isDarker
    : eligible(row, kind === 'alternative' ? RECOMMENDATION_RULES.alternativeMaximumCloudCover : RECOMMENDATION_RULES.maximumCloudCover)
  for (const row of [...rows].sort((a, b) => a.start - b.start)) {
    const previous = current.at(-1)
    if (!allowed(row) || row.end <= row.start || (previous && row.start !== previous.end)) {
      if (current.length) groups.push(current)
      current = []
    }
    if (allowed(row) && row.end > row.start) current.push(row)
  }
  if (current.length) groups.push(current)
  return groups.flatMap(group => {
    const start = group[0].start, end = group[group.length - 1].end, duration = end - start
    const durationMinutes = duration / MINUTE
    const minimum = kind === 'alternative' ? RECOMMENDATION_RULES.alternativeMinimumMinutes : RECOMMENDATION_RULES.minimumMinutes
    if (durationMinutes < minimum) return []
    const meanCloudCover = group.reduce((sum, row) => sum + (row.cloudCover ?? 100) * (row.end - row.start), 0) / duration
    const moonlightPenalty = group.reduce((sum, row) => sum
      + (row.moonIllumination ?? 1) * Math.max(0, Math.sin((row.moonAltitude ?? 90) * Math.PI / 180)) * (row.end - row.start), 0) / duration
    const allClear = group.every(row => row.cloudCover !== null && row.cloudCover <= RECOMMENDATION_RULES.maximumCloudCover)
    const windowKind = kind !== 'alternative' ? 'good' : allClear && durationMinutes < RECOMMENDATION_RULES.minimumMinutes ? 'shorter' : 'less-clear'
    if (kind === 'alternative' && allClear && durationMinutes >= RECOMMENDATION_RULES.minimumMinutes) return []
    return [{ start, end, nightDate, durationMinutes, meanCloudCover, moonlightPenalty,
      score: meanCloudCover + RECOMMENDATION_RULES.moonlightWeight * moonlightPenalty, kind: windowKind as ViewingWindow['kind'] }]
  }).sort(compareWindows)
}

export function compareWindows(a: ViewingWindow, b: ViewingWindow): number {
  return a.score - b.score || b.durationMinutes - a.durationMinutes || a.start - b.start
}

export function buildForecast(forecast: Forecast, now = Date.now(), sky: AstronomyProvider = astronomy): ForecastOutlook {
  if (!Number.isFinite(now)) throw new RangeError('Invalid forecast reference time.')
  const location = forecast.location
  let firstDate = observingDate(now, location.timeZone)
  // Keep the still-active after-midnight night, but do not spend a forecast row on last night's daylight.
  const firstDark = sky.darkness(location, nightBounds(firstDate, location.timeZone))
  if (firstDate !== localDate(now, location.timeZone) && !firstDark.intervals.some(interval => interval.end > now)) {
    firstDate = localDate(now, location.timeZone)
  }
  const nights: Night[] = Array.from({ length: 7 }, (_, index) => {
    const date = addCalendarDays(firstDate, index), bounds = nightBounds(date, location.timeZone)
    const dark = sky.darkness(location, bounds)
    const darkIntervals = dark.intervals.map(interval => ({ start: Math.max(interval.start, now), end: interval.end }))
      .filter(interval => interval.end > interval.start)
    const rows = rowsForNight(forecast, bounds, dark.intervals, now, sky)
    const remainingRows = rows.filter(row => row.start >= now)
    const windows = selectWindows(remainingRows, date)
    const darkerWindows = selectWindows(remainingRows, date, 'darker')
    const alternatives = windows.length ? [] : selectWindows(remainingRows, date, 'alternative')
    const expected = darkIntervals.reduce((sum, interval) => sum + interval.end - interval.start, 0)
    const available = remainingRows.filter(row => row.isDark && row.cloudCover !== null).reduce((sum, row) => sum + row.end - row.start, 0)
    const coverage = available === 0 ? 'missing' : expected > 0 && available >= expected - 1 ? 'complete' : 'partial'
    let moonIllumination: number | null = null
    try { moonIllumination = validNumber(sky.moon(location, (bounds.start + bounds.end) / 2).illumination, 0, 1) } catch { /* Display unknown. */ }
    let moonTimeline: MoonTimeline = { moonHorizonIntervals: [{ ...bounds, aboveHorizon: null }], moonEvents: [] }
    try { if (sky.moonTimeline) moonTimeline = sky.moonTimeline(location, bounds) } catch { /* Keep unknown timeline. */ }
    return { date, ...bounds, darkness: dark.status, astronomicalDarkIntervals: dark.intervals, darkIntervals, rows, windows, darkerWindows,
      bestWindow: windows[0] ?? null, alternatives, coverage, moonIllumination, ...moonTimeline }
  })
  const allWindows = nights.flatMap(night => night.windows).sort(compareWindows)
  return { nights, bestWindow: allWindows[0] ?? null, goodNights: nights.filter(night => night.windows.length > 0),
    alternatives: allWindows.length ? [] : nights.flatMap(night => night.alternatives).sort(compareWindows) }
}
