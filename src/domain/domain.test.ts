import { describe, expect, it } from 'vitest'
import { Body } from 'astronomy-engine'
import { astronomy, altitude, moonHorizonTimeline, type AstronomyProvider } from './astronomy'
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
  it('preserves precipitation gaps and boundaries without extending the cloud horizon', () => {
    const result = combineWeatherSeries([{ start: t, end: t + 2 * HOUR, value: 10 }], [], [], [
      { start: t + 30 * MINUTE, end: t + HOUR, value: 40 },
      { start: t + 90 * MINUTE, end: t + DAY, value: 0 },
    ])
    expect(result.map(row => row.precipitationProbability)).toEqual([null, 40, null, 0])
    expect(result.at(-1)?.end).toBe(t + 2 * HOUR)
  })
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

describe('Moon horizon timeline', () => {
  it('preserves available elapsed data while limiting recommendations to remaining dark hours', () => {
    const bounds = nightBounds('2026-12-01', site.timeZone)
    const dusk = bounds.start + 6 * HOUR, dawn = bounds.end - 6 * HOUR, now = dusk + 3 * HOUR + 17 * MINUTE
    const sky: AstronomyProvider = { ...fullDark, darkness: (_site, interval) => ({ status: 'normal', intervals: [{ start: interval.start + 6 * HOUR, end: interval.end - 6 * HOUR }] }) }
    const night = buildForecast(forecast([{ start: bounds.start, end: bounds.end, cloudCover: 10, temperatureC: 0, windSpeedKmh: 0 }]), now, sky).nights[0]
    expect(night.astronomicalDarkIntervals).toEqual([{ start: dusk, end: dawn }])
    expect(night.darkIntervals).toEqual([{ start: now, end: dawn }])
    expect(night.rows.some(row => row.start === dusk && row.cloudCover === 10)).toBe(true)
    expect(night.rows.some(row => row.start < now && row.end > now)).toBe(false)
    expect(night.bestWindow?.start).toBe(now)
    expect(night.darkerWindows.every(window => window.start >= now)).toBe(true)

    const elapsedOnly = buildForecast(forecast([{ start: dusk, end: now, cloudCover: 10, temperatureC: 0, windSpeedKmh: 0 }]), now, sky).nights[0]
    expect(elapsedOnly.coverage).toBe('missing')
    expect(elapsedOnly.bestWindow).toBeNull()
    expect(elapsedOnly.darkerWindows).toEqual([])
    expect(elapsedOnly.alternatives).toEqual([])
  })
  it('reports both rise and set with continuous states independent of forecast weather', () => {
    const bounds = nightBounds('2026-12-01', site.timeZone)
    const timeline = moonHorizonTimeline(site, bounds)
    expect(timeline.moonEvents.map(event => event.type)).toEqual(['set', 'rise'])
    // USNO one-day tables for Madison, queried Dec 3, 2026: Dec 1 set 12:34 CST,
    // Dec 2 rise 00:41 CST. Tables round to minutes; allow one minute.
    // https://aa.usno.navy.mil/api/rstt/oneday?date=2026-12-01&coords=43.0731,-89.4012&tz=-6
    expect(Math.abs(timeline.moonEvents[0].time - Date.parse('2026-12-01T12:34:00-06:00'))).toBeLessThan(MINUTE)
    expect(Math.abs(timeline.moonEvents[1].time - Date.parse('2026-12-02T00:41:00-06:00'))).toBeLessThan(MINUTE)
    expect(timeline.moonHorizonIntervals.map(interval => interval.aboveHorizon)).toEqual([true, false, true])
    expect(timeline.moonHorizonIntervals[0].start).toBe(bounds.start)
    expect(timeline.moonHorizonIntervals.at(-1)?.end).toBe(bounds.end)
    timeline.moonEvents.forEach((event, index) => {
      expect(event.time).toBe(timeline.moonHorizonIntervals[index].end)
      expect(event.time).toBe(timeline.moonHorizonIntervals[index + 1].start)
    })
    const outlook = buildForecast(forecast([]), bounds.start)
    expect(outlook.nights[0].coverage).toBe('missing')
    expect(outlook.nights[0].moonEvents).toEqual(timeline.moonEvents)
  })
  it.each([['2026-12-08', false], ['2026-12-22', true]] as const)('preserves an all-night horizon state without inventing events on %s', (date, aboveHorizon) => {
    const polar = { ...site, latitude: 89 }
    const bounds = nightBounds(date, site.timeZone)
    expect(moonHorizonTimeline(polar, bounds)).toEqual({ moonEvents: [], moonHorizonIntervals: [{ ...bounds, aboveHorizon }] })
  })
  it('uses absolute instants across time zones and represents unavailable calculations explicitly', () => {
    const bounds = nightBounds('2026-10-31', site.timeZone)
    expect(moonHorizonTimeline({ ...site, timeZone: 'Asia/Tokyo' }, bounds)).toEqual(moonHorizonTimeline(site, bounds))
    expect(moonHorizonTimeline({ ...site, latitude: NaN }, bounds)).toEqual({ moonEvents: [], moonHorizonIntervals: [{ ...bounds, aboveHorizon: null }] })
  })
  it('does not change recommendation scores when precipitation is absent or high', () => {
    const clear = row(t, 180)
    expect(selectWindows([{ ...clear, precipitationProbability: 100 }], '2026-12-01')).toEqual(selectWindows([clear], '2026-12-01'))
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
  it('keeps green nights eligible with bright or missing Moon context', () => {
    expect(selectWindows([row(t, 120, 10, { moonAltitude: 70, moonIllumination: 1, isDarker: false })], '2026-12-01')).toHaveLength(1)
    expect(selectWindows([row(t, 120, 10, { moonIllumination: null, moonAltitude: null })], '2026-12-01')).toHaveLength(1)
  })
  it('uses fractional cloud threshold, never rounding a poor value down', () => {
    expect(selectWindows([row(t, 120, 10)], '2026-12-01')).toHaveLength(1)
    expect(selectWindows([row(t, 120, 10.01)], '2026-12-01')).toHaveLength(0)
    for (const invalid of [-1, NaN, Infinity]) expect(selectWindows([row(t, 120, invalid)], '2026-12-01')).toEqual([])
  })
  it('ranks only by clouds, independently of Moon, temperature and wind', () => {
    const dark = selectWindows([row(t, 120, 10)], '2026-12-01')[0]
    const moonlit = selectWindows([row(t, 120, 10, { moonAltitude: 90, moonIllumination: 1 })], '2026-12-01')[0]
    const cold = selectWindows([row(t, 120, 10, { temperatureC: -30, windSpeedKmh: 90 })], '2026-12-01')[0]
    expect(dark.score).toBe(10)
    expect(moonlit.score).toBe(10)
    expect(cold.score).toBe(dark.score)
    expect(compareWindows(dark, moonlit)).toBe(0)
  })
  it('weights cloud values by duration and breaks ties by duration then earlier time', () => {
    const mixed = selectWindows([row(t, 30, 0), row(t + 30 * MINUTE, 90, 8)], '2026-12-01')[0]
    expect(mixed.meanCloudCover).toBe(6)
    const longer = selectWindows([row(t, 180, 6)], '2026-12-01')[0]
    expect(compareWindows(longer, mixed)).toBeLessThan(0)
    expect(compareWindows(mixed, { ...mixed, start: t + HOUR })).toBeLessThan(0)
  })
  it('does not return short or non-green alternatives', () => {
    expect(selectWindows([row(t, 119)], '2026-12-01', 'alternative')).toEqual([])
    expect(selectWindows([row(t, 180, 40)], '2026-12-01', 'alternative')).toEqual([])
    expect(selectWindows([row(t, 180, 70)], '2026-12-01', 'alternative')).toEqual([])
    expect(selectWindows([row(t, 180, null)], '2026-12-01', 'alternative')).toEqual([])
  })
  it('breaks green runs at yellow even when the combined mean would be green', () => {
    expect(selectWindows([row(t, 60, 0), row(t + HOUR, 1, 11), row(t + 61 * MINUTE, 60, 0)], '2026-12-01')).toEqual([])
    const windows = selectWindows([row(t, 120, 4), row(t + 2 * HOUR, 120, 11), row(t + 4 * HOUR, 120, 8)], '2026-12-01')
    expect(windows.map(window => [window.start, window.end])).toEqual([[t, t + 2 * HOUR], [t + 4 * HOUR, t + 6 * HOUR]])
  })
})

describe('seven-night outlook', () => {
  it('retains green recommendations when Moon transitions are unavailable', () => {
    const sky: AstronomyProvider = { ...fullDark, moonTransitions: () => { throw new Error('Unavailable') } }
    const result = buildForecast(forecast([row(t, 180)]), t, sky)
    expect(result.bestWindow?.durationMinutes).toBe(180)
    expect(result.alternatives).toEqual([])
    expect(result.nights[0].darkerWindows).toEqual([])
    expect(result.nights[0].rows.every(item => item.moonAltitude === null)).toBe(true)
  })
  it('selects across all seven nights and highlights every qualifying night', () => {
    const start = localNoon('2026-12-01', site.timeZone)
    const intervals = Array.from({ length: 7 }, (_, i) => row(start + i * DAY, 24 * 60, 10 - i))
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
  it('returns no alternatives when no green two-hour window qualifies', () => {
    const result = buildForecast(forecast([row(t, 90)]), t, fullDark)
    expect(result.bestWindow).toBeNull()
    expect(result.alternatives).toEqual([])
    expect(result.goodNights).toEqual([])
    expect(result.nights.every(night => night.alternatives.length === 0)).toBe(true)
  })
  it('orders Middleton-style green nights by 4%, 8%, then 9% and skips non-green nights', () => {
    const start = localNoon('2026-12-01', site.timeZone)
    const intervals = [9, 11, 4, 8, 100].map((cloud, index) => row(start + index * DAY, 180, cloud))
    const result = buildForecast(forecast(intervals), start, fullDark)
    expect(result.goodNights.map(night => night.bestWindow?.meanCloudCover)).toEqual([4, 8, 9])
    expect(result.goodNights.map(night => night.date)).toEqual(['2026-12-03', '2026-12-04', '2026-12-01'])
    expect(result.bestWindow).toBe(result.goodNights[0].bestWindow)
    expect(result.nights.map(night => night.date)).toEqual(Array.from({ length: 7 }, (_, i) => `2026-12-0${i + 1}`))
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
