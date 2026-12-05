import { SiderealTime } from 'astronomy-engine'
import { describe, expect, it } from 'vitest'
import { buildNightHighlights, type FixedTarget, type SkyCatalog } from './night-highlights'
import { compareImagingCandidates, selectObservingSession, shortlistTargets, viewingScore } from './target-selection'
import { assessVesperaTarget } from './vespera-suitability'
import { buildForecast } from './recommendations'
import { HOUR, nightBounds } from './time'
import type { Location } from './types'

const location: Location = { id: 'madison', name: 'Madison', latitude: 43.0731, longitude: -89.4012, timeZone: 'America/Chicago' }
const start = Date.parse('2026-12-06T01:00:00Z')
const dark = [{ start, end: start + 8 * HOUR }]
const transitRa = (instant: number) => (SiderealTime(new Date(instant)) + location.longitude / 15 + 24) % 24
const target = (id: string, changes: Partial<FixedTarget> = {}): FixedTarget => ({ id, name: id, kind: 'nebula',
  raHours: transitRa(start + 4 * HOUR), decDegrees: 20, magnitude: 8, angularSizeArcmin: [10, 5],
  sources: [{ label: 'Object Guide', url: 'https://science.nasa.gov/' }], ...changes })

describe('bounded deep-sky selection', () => {
  it('shortlists exactly 48 from a larger usable pool with deterministic ties and no mutation', () => {
    const pool = Array.from({ length: 120 }, (_, index) => target(`target-${String(index).padStart(3, '0')}`))
    const before = JSON.stringify(pool)
    const selected = shortlistTargets(pool, location, dark)
    expect(selected).toHaveLength(48)
    expect(selected.length).toBeGreaterThan(12)
    expect(selected.map(item => item.id)).toEqual(pool.slice(0, 48).map(item => item.id))
    expect(shortlistTargets([...pool].reverse(), location, dark)).toEqual(selected)
    expect(JSON.stringify(pool)).toBe(before)
  })

  it('excludes invalid positions, unreachable southern objects, and too-faint known V values while retaining unknowns', () => {
    const pool = [target('unknown-v', { magnitude: null }), target('absent-v', { magnitude: undefined, angularSizeArcmin: undefined }),
      target('limit-v', { magnitude: 12 }), target('faint', { magnitude: 12.01 }), target('nan-v', { magnitude: NaN }),
      target('infinite-v', { magnitude: Infinity }), target('southern', { decDegrees: -80 }),
      target('bad-ra', { raHours: 24 }), target('bad-dec', { decDegrees: 91 }), target('nan-ra', { raHours: NaN })]
    const selected = shortlistTargets(pool, location, dark)
    expect(selected.map(item => item.id).sort()).toEqual(['absent-v', 'limit-v', 'unknown-v'])
    expect(selected.find(item => item.id === 'unknown-v')?.magnitude).toBeNull()
    expect(selected.find(item => item.id === 'absent-v')?.angularSizeArcmin).toBeUndefined()
  })

  it('prefers rewarding frame sizes, supports mosaics and retains uncertain targets', () => {
    const pool = [target('small', { angularSizeArcmin: [1, 1] }), target('unknown', { angularSizeArcmin: undefined }),
      target('preferred-min', { angularSizeArcmin: [2, 1] }), target('preferred-max', { angularSizeArcmin: [150, 80] }),
      target('wide', { angularSizeArcmin: [151, 80] })]
    const selected = shortlistTargets(pool, location, dark)
    expect(selected.slice(0, 2).map(item => item.id).sort()).toEqual(['preferred-max', 'wide'])
    expect(selected).toHaveLength(pool.length)
  })

  it('scores only overlapping known conditions and prefers green over Moon-below time', () => {
    const window = [{ start, end: start + HOUR }]
    expect(viewingScore(window)).toBe(0)
    expect(viewingScore(window, { green: [{ start: start + HOUR, end: start + 2 * HOUR }], moonless: [] })).toBe(0)
    const green = viewingScore(window, { green: [{ start: start - HOUR, end: start + 2 * HOUR }], moonless: [] })
    const moonless = viewingScore(window, { green: [], moonless: [{ start: start - HOUR, end: start + 2 * HOUR }] })
    expect(green).toBeGreaterThan(moonless)
    expect(moonless).toBeGreaterThan(0)
    expect(viewingScore(window, { green: window, moonless: [] })).toBe(green)
  })

  it('changes exact target order with green and Moon-below windows without changing forecast recommendations', () => {
    const bounds = nightBounds('2026-12-05', location.timeZone)
    const forecast = buildForecast({ location, source: 'NWS', intervals: [], issuedAt: bounds.start, fetchedAt: bounds.start }, bounds.start)
    const night = { ...forecast.nights[0], astronomicalDarkIntervals: dark }
    const before = JSON.stringify(forecast)
    const catalog: SkyCatalog = { version: 'fixture', meteorCoverage: { start: 0, end: 0 }, meteors: [], deepSky: [
      target('early', { raHours: transitRa(start + HOUR) }), target('late', { raHours: transitRa(start + 7 * HOUR) }),
    ] }
    const early = [{ start, end: start + 2 * HOUR }], late = [{ start: start + 6 * HOUR, end: start + 8 * HOUR }]
    const ids = (green: typeof dark, moonless: typeof dark) => buildNightHighlights(location, night, catalog, { green, moonless }).items
      .filter(item => item.kind === 'deep-sky').map(item => item.id)
    expect(ids(early, late)[0]).toBe('deep-sky-early')
    expect(ids(late, early)[0]).toBe('deep-sky-late')
    expect(ids([], early)[0]).toBe('deep-sky-early')
    // Without clear data, a longer continuous astronomical window now outranks Moon preference.
    expect(ids([], late)[0]).toBe('deep-sky-early')
    expect(JSON.stringify(forecast)).toBe(before)
  })

  it('selects continuous sessions without summing cloudy gaps or double-counting overlapping intervals', () => {
    const windows = [{ start, end: start + 4 * HOUR }]
    const fragmented = [0, 30, 60, 90].map(minutes => ({ start: start + minutes * 60_000, end: start + (minutes + 20) * 60_000 }))
    const uncertain = selectObservingSession(windows, { green: fragmented, moonless: [] })!
    expect(uncertain.weather).toBe('uncertain')
    expect(uncertain.durationMinutes).toBe(240)
    const continuous = selectObservingSession(windows, { green: [...fragmented, { start: start + 2 * HOUR, end: start + 2.5 * HOUR }],
      moonless: [{ start, end: start + 4 * HOUR }, { start, end: start + 4 * HOUR }] })!
    expect(continuous.window).toEqual({ start: start + 2 * HOUR, end: start + 2.5 * HOUR })
    expect(continuous.weather).toBe('clear')
    expect(continuous.durationMinutes).toBe(30)
    expect(continuous.moonlessMinutes).toBe(30)
    expect(continuous.reasons[0]).toBe('30m Continuous Clear Sky')
    expect(selectObservingSession(windows, { green: windows, moonless: [] })?.reasons[0]).toBe('4h Continuous Clear Sky')
    expect(selectObservingSession(windows, { green: [{ start, end: start + 135.9 * 60_000 }], moonless: [] })?.reasons[0]).toBe('2h 15m Continuous Clear Sky')
  })

  it('ranks suitability before session length or altitude once both candidates have clear sessions', () => {
    const selection = selectObservingSession(dark, { green: dark, moonless: [] })!
    const native = { id: 'native', suitability: assessVesperaTarget(target('native')), selection, altitude: 35 }
    const tiny = { id: 'tiny', suitability: assessVesperaTarget(target('tiny', { kind: 'galaxy', angularSizeArcmin: [1, 1] })),
      selection: { ...selection, durationMinutes: 600 }, altitude: 89 }
    expect(compareImagingCandidates(native, tiny)).toBeLessThan(0)
    const mosaic = { ...native, id: 'mosaic', suitability: assessVesperaTarget(target('mosaic', { angularSizeArcmin: [180, 90] })) }
    expect(compareImagingCandidates(mosaic, { ...native, selection: { ...selection, weather: 'uncertain' } })).toBeLessThan(0)
  })

  it('rejects targets outside the mosaic frame and keeps bestTime inside the selected clear session', () => {
    expect(shortlistTargets([target('oversized', { angularSizeArcmin: [234, 132] })], location, dark)).toEqual([])
    const bounds = nightBounds('2026-12-05', location.timeZone)
    const night = { ...buildForecast({ location, source: 'NWS', intervals: [], issuedAt: bounds.start, fetchedAt: bounds.start }, bounds.start).nights[0], astronomicalDarkIntervals: dark }
    const catalog: SkyCatalog = { version: 'test', meteorCoverage: { start: 0, end: 0 }, meteors: [], deepSky: [target('candidate')] }
    const green = [{ start: start + HOUR, end: start + 2 * HOUR }]
    const item = buildNightHighlights(location, night, catalog, { green, moonless: [] }).items.find(item => item.kind === 'deep-sky')!
    if (item.kind !== 'deep-sky') throw new Error('Expected deep-sky pick')
    expect(item.selection?.window).toEqual(green[0])
    expect(item.bestTime).toBeGreaterThanOrEqual(green[0].start)
    expect(item.bestTime).toBeLessThan(green[0].end)
    expect(item.windows[0].end).toBeGreaterThan(green[0].end)
  })
  it('prefers rewarding image footprint over all-night duration for real catalogue objects', () => {
    const selection = selectObservingSession(dark, { green: dark, moonless: [] })!
    const candidates = [
      { id: 'ngc1560', suitability: assessVesperaTarget(target('ngc1560', { kind: 'galaxy', angularSizeArcmin: [8.3, 1.68], magnitude: 11.5 })), selection, altitude: 80 },
      { id: 'ngc2146', suitability: assessVesperaTarget(target('ngc2146', { kind: 'galaxy', angularSizeArcmin: [5.31, 4.32], magnitude: 10.69 })), selection, altitude: 80 },
      { id: 'm42', suitability: assessVesperaTarget(target('m42', { kind: 'nebula', angularSizeArcmin: [90, 60], magnitude: 4 })),
        selection: { ...selection, window: { start, end: start + HOUR }, durationMinutes: 60 }, altitude: 40 },
    ]
    expect([...candidates].sort(compareImagingCandidates)[0].id).toBe('m42')
    // Clear weather remains the first condition: a cloudy rewarding target cannot displace a clear one.
    candidates[2].selection = { ...candidates[2].selection, weather: 'uncertain' }
    expect([...candidates].sort(compareImagingCandidates)[0].id).not.toBe('m42')
  })

  it('preserves sourced meteor activity and peak when no radiant is supplied', () => {
    const bounds = nightBounds('2026-12-05', location.timeZone)
    const night = buildForecast({ location, source: 'NWS', intervals: [], issuedAt: bounds.start, fetchedAt: bounds.start }, bounds.start).nights[0]
    const catalog: SkyCatalog = { version: 'fixture', meteorCoverage: bounds, deepSky: [], meteors: [{ id: 'no-radiant', name: 'Published Shower',
      active: bounds, peak: { start: start + HOUR, end: start + HOUR }, peakPrecision: 'hour', sources: [{ label: 'IMO', url: 'https://www.imo.net/calendar/' }] }] }
    expect(buildNightHighlights(location, night, catalog).items.find(item => item.id === 'meteor-no-radiant')).toMatchObject({
      title: 'Published Shower', peak: catalog.meteors[0].peak, visibility: 'unavailable', windows: [], bestTime: null,
    })
  })
})
