import { describe, expect, it } from 'vitest'
import { Body, DefineStar, Equator, Horizon, Observer } from 'astronomy-engine'
import { buildNightHighlights, fixedTargetAltitude, safeHighlightSources, type MeteorShower, type SkyCatalog } from './night-highlights'
import { buildForecast } from './recommendations'
import type { Location, Night } from './types'
import { HOUR, MINUTE, nightBounds } from './time'

const site: Location = { id: 'madison', name: 'Madison, WI', latitude: 43.0731, longitude: -89.4012, timeZone: 'America/Chicago' }
const sources = [{ label: 'NASA', url: 'https://science.nasa.gov/' }]
const catalog: SkyCatalog = { version: 'test', meteorCoverage: { start: Date.UTC(2026, 0), end: Date.UTC(2028, 0) }, meteors: [], deepSky: [
  { id: 'm42', name: 'Orion Nebula', raHours: 5.588, decDegrees: -5.39, kind: 'nebula', sources, description: 'A stellar nursery in Orion.', angularSizeArcmin: [85, 60], equipmentNote: 'Check framing.' },
] }
function night(date = '2026-12-04', location = site): Night {
  const bounds = nightBounds(date, location.timeZone)
  return buildForecast({ location, source: 'NWS', intervals: [], issuedAt: bounds.start, fetchedAt: bounds.start }, bounds.start).nights[0]
}
function shower(overrides: Partial<MeteorShower> = {}): MeteorShower {
  return { id: 'fixture', name: 'Fixture Shower', active: catalog.meteorCoverage,
    peakPrecision: 'hour', radiant: { raHours: 7.5, decDegrees: 33, epoch: 'J2000' }, sources, ...overrides }
}

describe('nightly highlight contracts', () => {
  it('keeps weather and ranking unchanged and returns full-night useful deep-sky windows', () => {
    const observingNight = night(), before = JSON.stringify(observingNight)
    const result = buildNightHighlights(site, observingNight, catalog)
    expect(JSON.stringify(observingNight)).toBe(before)
    expect(result.status).toBe('ready')
    const target = result.items.find(item => item.kind === 'deep-sky')!
    expect(target.title).toBe('Orion Nebula')
    expect(target.summary).toBe('A stellar nursery in Orion.')
    expect(target).toMatchObject({ angularSizeArcmin: [85, 60], equipmentNote: 'Check framing.' })
    expect(target.windows.every(window => window.end - window.start >= 30 * MINUTE)).toBe(true)
    expect(target.windows.every(window => observingNight.astronomicalDarkIntervals!.some(dark => window.start >= dark.start && window.end <= dark.end))).toBe(true)
    expect(observingNight.coverage).toBe('missing')
    const clipped = { ...observingNight, darkIntervals: [] }
    expect(buildNightHighlights(site, clipped, catalog)).toEqual(result)
  })
  it('precesses J2000 positions consistently with the engine fixed-star reference path', () => {
    const instant = Date.parse('2046-12-05T05:00:00Z')
    DefineStar(Body.Star8, 5.588, -5.39, 1000)
    const observer = new Observer(site.latitude, site.longitude, 0)
    const eq = Equator(Body.Star8, new Date(instant), observer, true, false)
    const reference = Horizon(new Date(instant), observer, eq.ra, eq.dec).altitude
    expect(fixedTargetAltitude(site, instant, 5.588, -5.39)).toBeCloseTo(reference, 3)
    expect(() => fixedTargetAltitude(site, instant, 25, 0)).toThrow('Invalid catalog coordinates')
  })
  it('distinguishes no darkness, unavailable astronomy, and a valid empty selection', () => {
    const observingNight = night()
    expect(buildNightHighlights(site, { ...observingNight, darkness: 'none', astronomicalDarkIntervals: [] }, catalog).status).toBe('no-darkness')
    expect(buildNightHighlights(site, { ...observingNight, darkness: 'unavailable' }, catalog).status).toBe('unavailable')
    const empty = buildNightHighlights(site, observingNight, { ...catalog, deepSky: [] })
    expect(empty.status).toBe('ready')
    expect(empty.items).toEqual([])
  })
  it('preserves observing dates through DST and does not merge across separate dark intervals', () => {
    for (const date of ['2026-03-07', '2026-10-31']) {
      const observingNight = night(date)
      expect(buildNightHighlights(site, observingNight, catalog).nightDate).toBe(date)
    }
    const observingNight = night(), dark = observingNight.astronomicalDarkIntervals![0]
    const middle = (dark.start + dark.end) / 2
    const split = { ...observingNight, astronomicalDarkIntervals: [{ start: dark.start, end: middle - HOUR }, { start: middle + HOUR, end: dark.end }] }
    expect(buildNightHighlights(site, split, catalog).items.every(item => item.windows.every(window => window.end <= middle - HOUR || window.start >= middle + HOUR))).toBe(true)
  })
  it('isolates invalid targets and rejects unsafe source links', () => {
    expect(safeHighlightSources([{ label: 'Bad', url: 'javascript:alert(1)' }, { label: 'Credentials', url: 'https://user:pass@example.com/' }, ...sources])).toEqual(sources)
    const result = buildNightHighlights(site, night(), { ...catalog, deepSky: [...catalog.deepSky, { ...catalog.deepSky[0], id: 'bad', raHours: NaN }] })
    expect(result.items.some(item => item.id === 'deep-sky-m42')).toBe(true)
    expect(result.warnings).toContain('Position unavailable for Orion Nebula.')
  })
})

describe('meteor activity and local radiant windows', () => {
  it('distinguishes a nominal peak instant in darkness from a daylight peak', () => {
    const observingNight = night(), dark = observingNight.astronomicalDarkIntervals![0]
    const peakTime = (dark.start + dark.end) / 2
    const result = buildNightHighlights(site, observingNight, { ...catalog, meteors: [shower({ peak: { start: peakTime, end: peakTime } })] })
    expect(result.items[0]).toMatchObject({ kind: 'meteor-shower', peakStatus: 'during-darkness', visibility: 'usable' })
    const dayPeak = buildNightHighlights(site, observingNight, { ...catalog, meteors: [shower({ peak: { start: observingNight.start, end: observingNight.start } })] })
    expect(dayPeak.items[0]).toMatchObject({ peakStatus: 'outside-darkness' })
    const atDawn = buildNightHighlights(site, observingNight, { ...catalog, meteors: [shower({ peak: { start: dark.end, end: dark.end } })] })
    expect(atDawn.items[0]).toMatchObject({ peakStatus: 'outside-darkness' })
  })
  it('retains active-shower context when its radiant never clears the threshold', () => {
    const result = buildNightHighlights(site, night(), { ...catalog, meteors: [shower({ radiant: { raHours: 0, decDegrees: -89, epoch: 'J2000' } })] })
    expect(result.items[0]).toMatchObject({ visibility: 'below-threshold', windows: [], bestTime: null })
  })
  it('clips activity across New Year and exposes unavailable catalog coverage', () => {
    const observingNight = night('2026-12-31'), dark = observingNight.astronomicalDarkIntervals![0]
    const active = { start: dark.start + HOUR, end: dark.end - HOUR }
    const result = buildNightHighlights(site, observingNight, { ...catalog, meteors: [shower({ active })] })
    expect(result.items[0].windows.every(window => window.start >= active.start && window.end <= active.end)).toBe(true)
    expect(buildNightHighlights(site, night('2028-01-01'), catalog).meteorCoverage).toBe('unavailable')
    const beyondCoverage = { ...catalog, meteors: [shower({ active: { start: Date.UTC(2027, 11, 28), end: Date.UTC(2028, 0, 12) } })] }
    const expired = buildNightHighlights(site, night('2028-01-01'), beyondCoverage)
    expect(expired.items.some(item => item.kind === 'meteor-shower')).toBe(false)
    const partialNight = night('2027-12-31')
    const partial = buildNightHighlights(site, partialNight, beyondCoverage)
    expect(partial.meteorCoverage).toBe('unavailable') // Madison darkness starts after the UTC coverage boundary.
  })
})

describe('locally calculated close pairs', () => {
  it('matches independent JPL Horizons Moon/Jupiter topocentric airless coordinates', () => {
    // JPL Horizons API, retrieved 2026-12-04. COMMAND 301 and 599, CENTER coord@399,
    // SITE_COORD -89.4012,43.0731,0; QUANTITIES 2,4; APPARENT AIRLESS; ANG_FORMAT DEG.
    // https://ssd-api.jpl.nasa.gov/doc/horizons.html
    // 2026-12-27 11:40 UTC: Moon RA145.49606 Dec12.90166 Alt46.716271;
    // Jupiter RA149.22814 Dec13.47568 Alt49.401749. The Horizons solar-presence code is night.
    const instant = Date.parse('2026-12-27T11:40:00Z')
    const observingNight = { ...night('2026-12-26'), astronomicalDarkIntervals: [{ start: instant - MINUTE, end: instant }] }
    const pair = buildNightHighlights(site, observingNight, catalog).items.find(item => item.id === 'pair-Moon-Jupiter')
    if (pair?.kind !== 'planet-pair') throw new Error('Expected the independently sourced pair.')
    expect(pair.bestTime).toBe(instant)
    expect(Math.abs(pair.altitudesDegrees[0] - 46.716271)).toBeLessThan(0.01)
    expect(Math.abs(pair.altitudesDegrees[1] - 49.401749)).toBeLessThan(0.01)
    const rad = Math.PI / 180
    const separation = Math.acos(Math.sin(12.90166 * rad) * Math.sin(13.47568 * rad)
      + Math.cos(12.90166 * rad) * Math.cos(13.47568 * rad) * Math.cos((145.49606 - 149.22814) * rad)) / rad
    expect(Math.abs(pair.separationDegrees - separation)).toBeLessThan(0.01)
  })
  it('requires both bodies above 10 degrees and separation within five degrees', () => {
    const observingNight = night('2026-12-26')
    const result = buildNightHighlights(site, observingNight, catalog)
    const pair = result.items.find(item => item.kind === 'planet-pair')
    expect(pair?.kind).toBe('planet-pair')
    if (pair?.kind !== 'planet-pair') throw new Error('Expected the Moon/Jupiter fixture pair.')
    expect(pair.bodies).toEqual(['Moon', 'Jupiter'])
    expect(pair.separationDegrees).toBeLessThanOrEqual(5)
    expect(pair.altitudesDegrees.every(altitude => altitude >= 10)).toBe(true)
    expect(pair.windows.every(window => observingNight.astronomicalDarkIntervals!.some(dark => window.start >= dark.start && window.end <= dark.end))).toBe(true)
  })
  it('does not manufacture a pair when no local dark pair qualifies', () => {
    expect(buildNightHighlights(site, night('2026-12-04'), catalog).items.some(item => item.kind === 'planet-pair')).toBe(false)
  })
})
