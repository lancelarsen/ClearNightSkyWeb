import { SiderealTime } from 'astronomy-engine'
import { describe, expect, it } from 'vitest'
import { buildNightHighlights, type FixedTarget, type SkyCatalog } from './night-highlights'
import { shortlistTargets, viewingScore } from './target-selection'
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

  it('prefers useful known frame sizes without discarding unknown or wider objects', () => {
    const pool = [target('small', { angularSizeArcmin: [1, 1] }), target('unknown', { angularSizeArcmin: undefined }),
      target('preferred-min', { angularSizeArcmin: [2, 1] }), target('preferred-max', { angularSizeArcmin: [150, 80] }),
      target('wide', { angularSizeArcmin: [151, 80] })]
    const selected = shortlistTargets(pool, location, dark)
    expect(selected.slice(0, 2).map(item => item.id).sort()).toEqual(['preferred-max', 'preferred-min'])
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
    expect(ids([], late)[0]).toBe('deep-sky-late')
    expect(JSON.stringify(forecast)).toBe(before)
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
