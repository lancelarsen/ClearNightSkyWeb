import { describe, expect, it } from 'vitest'
import { Body } from 'astronomy-engine'
import { astronomy, altitude, type AstronomyProvider } from './astronomy'
import { combineWeatherSeries, normalizeSeries, parseDuration, parseValidTime } from './intervals'
import { buildForecast, compareWindows, selectWindows } from './recommendations'
import { addCalendarDays, DAY, formatTime, HOUR, localNoon, MINUTE, nightBounds, observingDate } from './time'
import type { Forecast, ForecastRow, Location, WeatherInterval } from './types'

const site: Location = { id: 'madison', name: 'Madison, WI', latitude: 43.0731, longitude: -89.4012, timeZone: 'America/Chicago' }
const t = Date.parse('2026-12-02T02:00:00Z')
const row = (start: number, minutes: number, cloudCover: number | null = 10, overrides: Partial<ForecastRow> = {}): ForecastRow => ({
  start, end: start + minutes * MINUTE, cloudCover, temperatureC: 4, windSpeedKmh: 10,
  isDark: true, moonAltitude: -20, moonIllumination: 0.8, isDarker: cloudCover !== null && cloudCover <= 10, ...overrides,
})
const fullDark: AstronomyProvider = {
  darkness: (_location, bounds) => ({ status: 'continuous', intervals: [bounds] }),
  moon: () => ({ altitude: -20, illumination: 0.8 }), moonTransitions: () => [],
}
const forecast = (intervals: WeatherInterval[], location = site): Forecast => ({
  location, intervals, issuedAt: t, fetchedAt: t, source: 'NWS',
})

describe('provider intervals', () => {
  it('parses days, hours, minutes, seconds, fractions and offset intervals', () => {
    expect(parseDuration('P1DT2H30M15S')).toBe(DAY + 2 * HOUR + 30 * MINUTE + 15_000)
    expect(parseDuration('PT1.5H')).toBe(90 * MINUTE)
    expect(parseValidTime('2026-12-01T20:00:00-06:00/PT3H')).toEqual({ start: t, end: t + 3 * HOUR })
    expect(parseValidTime('2026-12-02T02:00:00Z/2026-12-02T04:00:00Z')).toEqual({ start: t, end: t + 2 * HOUR })
  })
  it.each(['P', 'PT', 'P1M', 'PT0H', 'PT-1H', 'P1DT', 'PTNaNH'])('refuses unsupported duration %s', value => {
    expect(parseDuration(value)).toBeNull()
  })
  it('refuses intervals lacking offsets or with invalid/reversed endpoints', () => {
    expect(parseValidTime('2026-12-01T20:00:00/PT3H')).toBeNull()
    expect(parseValidTime('bad/PT3H')).toBeNull()
    expect(parseValidTime('2026-12-02T04:00:00Z/2026-12-02T02:00:00Z')).toBeNull()
  })
  it('preserves gaps/null/invalid values and resolves conflicting overlaps to unknown', () => {
    const series = normalizeSeries([
      { validTime: '2026-12-02T02:00:00Z/PT2H', value: 5 },
      { validTime: '2026-12-02T03:00:00Z/PT1H', value: 15 },
      { validTime: '2026-12-02T05:00:00Z/PT1H', value: null },
      { validTime: '2026-12-02T06:00:00Z/PT1H', value: 101 },
    ], { min: 0, max: 100 })
    expect(series.map(x => x.value)).toEqual([5, null, null, null, null])
    expect(combineWeatherSeries(series, [], []).map(x => x.temperatureC)).toEqual([null, null, null, null, null])
  })
  it('does not extend cloud horizon with comfort-only values', () => {
    expect(combineWeatherSeries([{ start: t, end: t + HOUR, value: 10 }],
      [{ start: t, end: t + DAY, value: 0 }], [])).toHaveLength(1)
    expect(combineWeatherSeries([], [{ start: t, end: t + DAY, value: 0 }], [])).toEqual([])
  })
})

describe('observing-location calendar', () => {
  it('uses 23/25 hour local-noon boundaries over DST instead of fixed days', () => {
    const spring = nightBounds('2026-03-07', site.timeZone), fall = nightBounds('2026-10-31', site.timeZone)
    expect(spring.end - spring.start).toBe(23 * HOUR)
    expect(fall.end - fall.start).toBe(25 * HOUR)
  })
  it('groups post-midnight hours with preceding evening independent of browser zone', () => {
    expect(observingDate(Date.parse('2026-12-02T09:00:00Z'), 'America/Los_Angeles')).toBe('2026-12-01')
    expect(formatTime(Date.parse('2026-12-02T09:00:00Z'), 'America/Los_Angeles')).toBe('1:00 AM')
    expect(localNoon('2026-12-01', site.timeZone)).toBe(Date.parse('2026-12-01T18:00:00Z'))
    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('refuses unresolved or invalid observing time zones', () => {
    expect(() => buildForecast(forecast([], { ...site, timeZone: '' }), t)).toThrow()
    expect(() => nightBounds('2026-12-01', 'Not/AZone')).toThrow()
  })
})

describe('viewing-window selection', () => {
  it.each([[119, 0], [120, 1], [121, 1]])('treats %i continuous minutes correctly', (minutes, count) => {
    expect(selectWindows([row(t, minutes)], '2026-12-01')).toHaveLength(count)
  })
  it('missing intervals and null clouds break continuity', () => {
    expect(selectWindows([row(t, 60), row(t + 61 * MINUTE, 60)], '2026-12-01')).toEqual([])
    expect(selectWindows([row(t, 60), row(t + HOUR, 60, null), row(t + 2 * HOUR, 60)], '2026-12-01')).toEqual([])
  })
  it('keeps clear bright-moon nights eligible and excludes missing astronomy', () => {
    expect(selectWindows([row(t, 120, 10, { moonAltitude: 70, moonIllumination: 1, isDarker: false })], '2026-12-01')).toHaveLength(1)
    expect(selectWindows([row(t, 120, 10, { moonIllumination: null })], '2026-12-01')).toEqual([])
  })
  it('uses fractional cloud threshold, never rounding a poor value down', () => {
    expect(selectWindows([row(t, 120, 25)], '2026-12-01')).toHaveLength(1)
    expect(selectWindows([row(t, 120, 25.01)], '2026-12-01')).toHaveLength(0)
  })
  it('ranks with clarity and Moon darkness but not temperature or wind', () => {
    const dark = selectWindows([row(t, 120, 10)], '2026-12-01')[0]
    const moonlit = selectWindows([row(t, 120, 10, { moonAltitude: 90, moonIllumination: 1 })], '2026-12-01')[0]
    const cold = selectWindows([row(t, 120, 10, { temperatureC: -30, windSpeedKmh: 90 })], '2026-12-01')[0]
    expect(dark.score).toBe(10)
    expect(moonlit.score).toBe(20)
    expect(cold.score).toBe(dark.score)
    expect(compareWindows(dark, moonlit)).toBeLessThan(0)
  })
  it('weights cloud values by duration and breaks ties by duration then earlier time', () => {
    const mixed = selectWindows([row(t, 30, 0), row(t + 30 * MINUTE, 90, 20)], '2026-12-01')[0]
    expect(mixed.meanCloudCover).toBe(15)
    const longer = selectWindows([row(t, 180, 15)], '2026-12-01')[0]
    expect(compareWindows(longer, mixed)).toBeLessThan(0)
    expect(compareWindows(mixed, { ...mixed, start: t + HOUR })).toBeLessThan(0)
  })
  it('labels short and less-clear alternatives without promoting them to good', () => {
    expect(selectWindows([row(t, 119)], '2026-12-01', 'alternative')[0].kind).toBe('shorter')
    expect(selectWindows([row(t, 180, 40)], '2026-12-01', 'alternative')[0].kind).toBe('less-clear')
    expect(selectWindows([row(t, 180, 70)], '2026-12-01', 'alternative')).toEqual([])
    expect(selectWindows([row(t, 180, null)], '2026-12-01', 'alternative')).toEqual([])
  })
})

describe('seven-night outlook', () => {
  it('does not recommend windows spanning unknown Moon transitions', () => {
    const sky: AstronomyProvider = { ...fullDark, moonTransitions: () => { throw new Error('Unavailable') } }
    const result = buildForecast(forecast([row(t, 180)]), t, sky)
    expect(result.bestWindow).toBeNull()
    expect(result.alternatives).toEqual([])
    expect(result.nights[0].darkerWindows).toEqual([])
    expect(result.nights[0].rows.every(item => item.moonAltitude === null)).toBe(true)
  })
  it('selects across all seven nights and highlights every qualifying night', () => {
    const start = localNoon('2026-12-01', site.timeZone)
    const intervals = Array.from({ length: 7 }, (_, i) => row(start + i * DAY, 24 * 60, 20 - i))
    const result = buildForecast(forecast(intervals), start, fullDark)
    expect(result.nights).toHaveLength(7)
    expect(result.goodNights).toHaveLength(7)
    expect(result.bestWindow?.nightDate).toBe('2026-12-07')
    expect(result.nights.every(night => night.coverage === 'complete')).toBe(true)
  })
  it('never recommends elapsed hours and reports incomplete horizons without fabricated clouds', () => {
    const result = buildForecast(forecast([row(t, 180)]), t + HOUR, fullDark)
    expect(result.bestWindow?.start).toBe(t + HOUR)
    expect(result.bestWindow?.durationMinutes).toBe(120)
    expect(result.nights[0].coverage).toBe('partial')
    expect(result.nights[1].coverage).toBe('missing')
    expect(result.nights[1].bestWindow).toBeNull()
  })
  it('clips at astronomical darkness and distinguishes no darkness', () => {
    const sky: AstronomyProvider = { ...fullDark, darkness: () => ({ status: 'normal', intervals: [{ start: t + HOUR, end: t + 3 * HOUR }] }) }
    const result = buildForecast(forecast([row(t, 300)]), t, sky)
    expect(result.bestWindow?.start).toBe(t + HOUR)
    expect(result.bestWindow?.end).toBe(t + 3 * HOUR)
    const absent = buildForecast(forecast([row(t, 300)]), t, { ...fullDark, darkness: () => ({ status: 'none', intervals: [] }) })
    expect(absent.bestWindow).toBeNull()
    expect(absent.nights[0].darkness).toBe('none')
  })
  it('provides honestly labeled alternatives only when there are no good nights', () => {
    const result = buildForecast(forecast([row(t, 90)]), t, fullDark)
    expect(result.bestWindow).toBeNull()
    expect(result.alternatives[0]?.kind).toBe('shorter')
  })
})

describe('astronomy calculations', () => {
  it('places Madison winter dark boundaries at geometric solar altitude -18 degrees', () => {
    const result = astronomy.darkness(site, nightBounds('2026-12-01', site.timeZone))
    expect(result.status).toBe('normal')
    expect(result.intervals).toHaveLength(1)
    for (const edge of [result.intervals[0].start, result.intervals[0].end]) {
      expect(altitude(Body.Sun, site, edge)).toBeCloseTo(-18, 2)
    }
  })
  it('matches the independent USNO Madison astronomical-twilight table within its minute precision', () => {
    // Retrieved 2026-12-01; USNO returns local standard time, Dec 1 dusk 18:05 and Dec 2 dawn 05:29.
    // https://aa.usno.navy.mil/calculated/rstt/year?ID=AA&year=2026&task=4&lat=43.0731&lon=-89.4012&label=Madison&tz=6&tz_sign=-1
    const interval = astronomy.darkness(site, nightBounds('2026-12-01', site.timeZone)).intervals[0]
    expect(Math.abs(interval.start - Date.parse('2026-12-02T00:05:00Z'))).toBeLessThan(90_000)
    expect(Math.abs(interval.end - Date.parse('2026-12-02T11:29:00Z'))).toBeLessThan(90_000)
  })
  it('does not substitute twilight at an Alaska summer location', () => {
    const alaska = { ...site, latitude: 71.29, longitude: -156.79, timeZone: 'America/Anchorage' }
    expect(astronomy.darkness(alaska, nightBounds('2026-06-21', alaska.timeZone))).toEqual({ status: 'none', intervals: [] })
    const pole = { ...alaska, latitude: 89 }
    expect(astronomy.darkness(pole, nightBounds('2026-12-21', pole.timeZone)).status).toBe('continuous')
  })
  it('returns an explicit unavailable result for invalid coordinates', () => {
    expect(astronomy.darkness({ ...site, latitude: 999 }, nightBounds('2026-12-01', site.timeZone)).status).toBe('unavailable')
  })
  it('matches independently published NASA lunar-eclipse full Moon and solar-eclipse new Moon cases', () => {
    // NASA GSFC: https://eclipse.gsfc.nasa.gov/OH/OH2022.html (Nov 8 total lunar eclipse 10:59 UT).
    expect(astronomy.moon(site, Date.parse('2022-11-08T10:59:00Z')).illumination).toBeGreaterThan(0.999)
    // NASA GSFC: https://eclipse.gsfc.nasa.gov/SEplot/SEplot2001/SE2024Apr08T.GIF (Apr 8 total solar eclipse).
    expect(astronomy.moon(site, Date.parse('2024-04-08T18:17:00Z')).illumination).toBeLessThan(0.001)
  })
})
