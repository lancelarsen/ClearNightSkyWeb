import { describe, expect, it } from 'vitest'
import { buildNightHighlights } from '../domain/night-highlights'
import { buildForecast } from '../domain/recommendations'
import { HOUR, nightBounds } from '../domain/time'
import type { Location } from '../domain/types'
import { deepSkyTargets, skyCatalog } from './sky-catalog'

const madison: Location = { id: 'madison', name: 'Madison, WI', latitude: 43.0731, longitude: -89.4012, timeZone: 'America/Chicago' }
const boston: Location = { id: 'boston', name: 'Boston, MA', latitude: 42.3601, longitude: -71.0589, timeZone: 'America/New_York' }
const instant = (value: string) => Date.parse(value)
const shower = (id: string) => {
  const entry = skyCatalog.meteors.find(item => item.id === id)
  if (!entry) throw new Error(`Missing published shower ${id}`)
  return entry
}
function highlights(date: string, location = madison) {
  const bounds = nightBounds(date, location.timeZone)
  const night = buildForecast({ location, source: 'NWS', intervals: [], issuedAt: bounds.start, fetchedAt: bounds.start }, bounds.start).nights[0]
  return buildNightHighlights(location, night, skyCatalog)
}

describe('published sky catalog', () => {
  it('retains unique target identities, valid coordinates, and reviewed HTTPS sources', () => {
    const entries = [...deepSkyTargets, ...skyCatalog.meteors]
    expect(new Set(entries.map(entry => entry.id)).size).toBe(entries.length)
    for (const entry of entries) {
      expect(entry.id.trim()).not.toBe('')
      expect(entry.sources.length).toBeGreaterThan(0)
      for (const source of entry.sources) {
        const url = new URL(source.url)
        expect(url.protocol).toBe('https:')
        expect(url.username + url.password).toBe('')
        expect(['science.nasa.gov', 'www.imo.net']).toContain(url.hostname)
      }
      const coordinates = 'raHours' in entry ? entry : entry.radiant!
      expect(Number.isFinite(coordinates.raHours)).toBe(true)
      expect(coordinates.raHours).toBeGreaterThanOrEqual(0)
      expect(coordinates.raHours).toBeLessThan(24)
      expect(Number.isFinite(coordinates.decDegrees)).toBe(true)
      expect(Math.abs(coordinates.decDegrees)).toBeLessThanOrEqual(90)
    }
  })

  it('keeps HEASARC landmark positions in hours and angular dimensions in arcminutes', () => {
    // Independent live TAP response, checked 2026-12-05; RA/Dec columns are degrees.
    // https://heasarc.gsfc.nasa.gov/xamin/vo/tap/sync
    // SELECT name,ra,dec,dimension FROM messier WHERE name IN ('M 31','M 42','M 45','M 57')
    const landmarks = [
      { id: 'm31', ra: 10.6748316278991, dec: 41.2666012792813, size: [178, 63] },
      { id: 'm42', ra: 83.8498489322818, dec: -5.45000710825151, size: [66, 60] },
      { id: 'm45', ra: 56.7498173397294, dec: 24.1166301744015, size: [110, 110] },
      { id: 'm57', ra: 283.399884012544, dec: 33.0333178814218, size: [1, 1] },
    ]
    for (const landmark of landmarks) {
      const target = deepSkyTargets.find(item => item.id === landmark.id)!
      expect(target.raHours * 15).toBeCloseTo(landmark.ra, 4)
      expect(target.decDegrees).toBeCloseTo(landmark.dec, 4)
      expect(target.angularSizeArcmin).toEqual(landmark.size)
    }
    // The broad M31/M45 fields exceed at least one side of the 150 x 84 arcminute native frame.
    for (const id of ['m31', 'm45']) expect(deepSkyTargets.find(item => item.id === id)?.equipmentNote).toMatch(/mosaic/i)
  })

  it('preserves the distinct 2026 and 2027 nominal predictions instead of repeating civil dates', () => {
    // IMO calendars, pp. 3/20 (2026), pp. 4/14 (2027), checked 2026-12-04.
    // https://www.imo.net/files/meteor-shower/cal2026.pdf
    // https://www.imo.net/files/meteor-shower/cal2027.pdf
    for (const [id, peak] of [
      ['2026-qua', '2026-01-03T21:00:00Z'], ['2027-qua', '2027-01-04T03:25:00Z'],
      ['2026-gem', '2026-12-14T14:00:00Z'], ['2027-gem', '2027-12-14T20:00:00Z'],
    ]) expect(shower(id)).toMatchObject({ peak: { start: instant(peak), end: instant(peak) }, peakPrecision: 'hour' })
  })

  it('preserves published ranges and day precision without fabricating a midpoint', () => {
    // Both IMO calendars p. 11 give a two-hour Perseid range; table 5 gives the Orionid date.
    expect(shower('2026-per')).toMatchObject({ peakPrecision: 'range', peak: { start: instant('2026-08-13T02:00:00Z'), end: instant('2026-08-13T04:00:00Z') } })
    expect(shower('2027-per')).toMatchObject({ peakPrecision: 'range', peak: { start: instant('2027-08-13T08:00:00Z'), end: instant('2027-08-13T10:00:00Z') } })
    expect(shower('2026-ori')).toMatchObject({ peakPrecision: 'day', peak: { start: instant('2026-10-21T00:00:00Z'), end: instant('2026-10-22T00:00:00Z') } })
    expect(shower('2027-ori')).toMatchObject({ peakPrecision: 'day', peak: { start: instant('2027-10-22T00:00:00Z'), end: instant('2027-10-23T00:00:00Z') } })
    for (const entry of skyCatalog.meteors) {
      expect(entry.active.end).toBeGreaterThan(entry.active.start)
      if (entry.peak) {
        expect(entry.peak.start).toBeGreaterThanOrEqual(entry.active.start)
        expect(entry.peak.end).toBeLessThan(entry.active.end)
        expect(entry.peak.end).toBeGreaterThanOrEqual(entry.peak.start)
        if (entry.peakPrecision === 'day') expect(entry.peak.end - entry.peak.start).toBe(24 * HOUR)
      }
    }
  })

  it('keeps annual activity inclusive through the published final day and retains New Year carryover', () => {
    // IMO 2026 p. 20: Geminids December 4–20; IMO 2027 p. 4: Quadrantids December 28–January 12.
    expect(shower('2026-gem').active).toEqual({ start: instant('2026-12-04T00:00:00Z'), end: instant('2026-12-21T00:00:00Z') })
    expect(shower('2027-qua').active).toEqual({ start: instant('2026-12-28T00:00:00Z'), end: instant('2027-01-13T00:00:00Z') })
    const carryover = shower('2027-qua-early')
    expect(carryover.active.start).toBe(instant('2027-12-28T00:00:00Z'))
    expect(carryover.peak).toBeUndefined()
    expect(carryover.peakPrecision).toBe('unknown')
    const item = highlights('2027-12-28').items.find(item => item.id === 'meteor-2027-qua-early')
    expect(item).toMatchObject({ kind: 'meteor-shower', peakStatus: 'unknown', peak: undefined })
  })

  it('distinguishes active Geminids from their daylight maximum and attributes January peak to its observing night', () => {
    const active = highlights('2026-12-04').items.find(item => item.id === 'meteor-2026-gem')
    expect(active).toMatchObject({ kind: 'meteor-shower', peakStatus: 'outside-darkness', visibility: 'usable' })
    const peakMorning = highlights('2026-12-13').items.find(item => item.id === 'meteor-2026-gem')
    expect(peakMorning).toMatchObject({ peakStatus: 'outside-darkness' }) // 14:00 UTC is after Madison's dawn.
    const january = highlights('2027-01-03')
    expect(january.nightDate).toBe('2027-01-03')
    expect(january.items.find(item => item.id === 'meteor-2027-qua')).toMatchObject({ peakStatus: 'during-darkness', visibility: 'usable' })
  })

  it('clips the real catalog at both coverage boundaries without hiding independent deep-sky targets', () => {
    expect(skyCatalog.meteorCoverage).toEqual({ start: instant('2026-01-01T00:00:00Z'), end: instant('2028-01-01T00:00:00Z') })
    const opening = highlights('2025-12-31', boston)
    expect(opening.meteorCoverage).toBe('partial')
    const quadrantids = opening.items.find(item => item.id === 'meteor-2026-qua')!
    expect(quadrantids.windows.length).toBeGreaterThan(0)
    expect(quadrantids.windows.every(window => window.start >= skyCatalog.meteorCoverage.start)).toBe(true)
    const closing = highlights('2027-12-31', boston)
    expect(closing.meteorCoverage).toBe('partial')
    expect(closing.items.filter(item => item.kind === 'meteor-shower').every(item => item.windows.every(window => window.end <= skyCatalog.meteorCoverage.end))).toBe(true)
    const expired = highlights('2028-01-01', boston)
    expect(expired.meteorCoverage).toBe('unavailable')
    expect(expired.items.some(item => item.kind === 'meteor-shower')).toBe(false)
    expect(expired.status).toBe('ready')
    expect(expired.items.some(item => item.kind === 'deep-sky')).toBe(true)
  })
})
