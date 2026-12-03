import { afterEach, describe, expect, it, vi } from 'vitest'
import { normalizeForecast, resolveCoordinates, searchLocations } from './providers'
const location = { id: 'test', name: 'Madison, WI', latitude: 43, longitude: -89, timeZone: 'America/Chicago' }
const values = (value: number | null) => [{ validTime: '2026-12-01T18:00:00Z/PT2H', value }]
afterEach(() => vi.unstubAllGlobals())
describe('provider boundaries', () => {
  it('converts units and retains unknown cloud data without guessing', () => {
    const result = normalizeForecast({ properties: { updateTime: '2026-12-01T17:00:00Z', skyCover: { uom: 'wmoUnit:percent', values: values(null) }, temperature: { uom: 'wmoUnit:degF', values: values(32) }, windSpeed: { uom: 'wmoUnit:m_s-1', values: values(10) } } }, location, 123)
    expect(result.intervals[0]).toMatchObject({ cloudCover: null, temperatureC: 0, windSpeedKmh: 36 })
    expect(result.fetchedAt).toBe(123)
    expect(result.issuedAt).toBe(Date.parse('2026-12-01T17:00:00Z'))
  })
  it('rejects unknown units instead of treating them as clear skies', () => {
    expect(() => normalizeForecast({ properties: { updateTime: '2026-12-01T17:00:00Z', skyCover: { uom: 'unknown', values: values(0) } } }, location)).toThrow('unsupported unit')
  })
  it.each([0, 25.5, 100, null, -1, 101])('normalizes precipitation probability %s without changing clouds', value => {
    const result = normalizeForecast({ properties: { updateTime: '2026-12-01T17:00:00Z', skyCover: { uom: 'wmoUnit:percent', values: values(10) }, probabilityOfPrecipitation: { uom: 'wmoUnit:percent', values: values(value) } } }, location)
    expect(result.intervals[0]).toMatchObject({ cloudCover: 10, precipitationProbability: value !== null && value >= 0 && value <= 100 ? value : null })
  })
  it.each([undefined, { uom: 'unsupported', values: values(50) }, { uom: 'wmoUnit:percent', values: 'invalid' }])('keeps missing or malformed precipitation unknown without losing the forecast', probabilityOfPrecipitation => {
    const result = normalizeForecast({ properties: { updateTime: '2026-12-01T17:00:00Z', skyCover: { uom: 'wmoUnit:percent', values: values(10) }, probabilityOfPrecipitation } }, location)
    expect(result.intervals[0]).toMatchObject({ cloudCover: 10, precipitationProbability: null })
  })
  it('requests the US filter and removes non-US candidates', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [{ id: 1, name: 'Austin', admin1: 'Texas', latitude: 30, longitude: -97, timezone: 'America/Chicago', country_code: 'US' }, { id: 2, name: 'Elsewhere', country_code: 'CA' }] })))
    vi.stubGlobal('fetch', fetchMock)
    expect(await searchLocations('Austin, TX')).toHaveLength(1)
    expect(fetchMock.mock.calls[0][0]).toContain('countryCode=US')
    expect(fetchMock.mock.calls[0][0]).toContain('name=Austin%2C+TX')
    await searchLocations('Austin, TX')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
  it('propagates cancellation rather than presenting empty search results', async () => {
    const controller = new AbortController(); controller.abort()
    await expect(searchLocations('Madison, WI', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
  it('resolves geolocation through NWS metadata with nearby-place wording', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ properties: { timeZone: 'America/Chicago', relativeLocation: { properties: { city: 'Madison', state: 'WI' } } } }))))
    expect(await resolveCoordinates(43, -89)).toMatchObject({ name: 'Near Madison, WI', latitude: 43, timeZone: 'America/Chicago' })
  })
})
