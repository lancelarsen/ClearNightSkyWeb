import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CatalogResponse } from '../domain/catalog-sources'

const fetchedAt = Date.parse('2026-12-05T00:00:00Z')
function payload(): CatalogResponse {
  return { schemaVersion: 1, catalog: { version: 'fixture-v1', meteorCoverage: { start: 0, end: 0 }, meteorCoverageIntervals: [], meteors: [], deepSky: [
    { id: 'm42', name: 'Orion', kind: 'nebula', raHours: 5.5, decDegrees: -5, magnitude: null,
      sources: [{ label: 'OpenNGC', url: 'https://github.com/mattiaverga/OpenNGC' }] },
  ] }, sources: [{ id: 'openngc', status: 'bundled', sourceUrl: 'https://github.com/mattiaverga/OpenNGC', fetchedAt, checkedAt: null,
    stale: true, recordCount: 1, coverage: [], license: 'CC BY-SA 4.0', sourceVersion: 'fixture-v1' }] }
}
beforeEach(() => { vi.resetModules(); vi.stubGlobal('fetch', vi.fn()) })
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('astronomy catalog client', () => {
  it('deduplicates pending requests and preserves source timestamps during its hourly cache', async () => {
    let finish!: (response: Response) => void
    vi.mocked(fetch).mockImplementation(() => new Promise(resolve => { finish = resolve }))
    let now = fetchedAt
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const { fetchSkyCatalog } = await import('./astronomy-catalog')
    const first = fetchSkyCatalog(), second = fetchSkyCatalog()
    expect(first).toBe(second)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe('/api/astronomy/catalog')
    expect(vi.mocked(fetch).mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal)
    finish(new Response(JSON.stringify(payload())))
    const data = await first
    now += 59 * 60_000
    expect(await fetchSkyCatalog()).toBe(data)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(data.sources[0].fetchedAt).toBe(fetchedAt)
    expect(data.sources[0].checkedAt).toBeNull()
    expect(data.sources[0].status).toBe('bundled')
    expect(data.sources[0].stale).toBe(true)
  })

  it('surfaces a failed refresh without replacing good data and allows a later retry', async () => {
    let now = fetchedAt
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify(payload())))
      .mockResolvedValueOnce(new Response('Unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...payload(), catalog: { ...payload().catalog, version: 'fixture-v2' } })))
    const { fetchSkyCatalog } = await import('./astronomy-catalog')
    const first = await fetchSkyCatalog()
    now += 60 * 60_000
    await expect(fetchSkyCatalog()).rejects.toThrow('unavailable')
    expect(first.catalog.version).toBe('fixture-v1')
    expect((await fetchSkyCatalog()).catalog.version).toBe('fixture-v2')
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it.each([
    ['unsupported schema', (data: ReturnType<typeof payload>) => ({ ...data, schemaVersion: 99 })],
    ['null target', (data: ReturnType<typeof payload>) => ({ ...data, catalog: { ...data.catalog, deepSky: [null] } })],
    ['invalid coordinate', (data: ReturnType<typeof payload>) => ({ ...data, catalog: { ...data.catalog, deepSky: [{ ...data.catalog.deepSky[0], raHours: 24 }] } })],
    ['missing coverage', (data: ReturnType<typeof payload>) => ({ ...data, catalog: { ...data.catalog, meteorCoverage: undefined } })],
    ['null source', (data: ReturnType<typeof payload>) => ({ ...data, sources: [null] })],
    ['nontext equipment note', (data: ReturnType<typeof payload>) => ({ ...data, catalog: { ...data.catalog, deepSky: [{ ...data.catalog.deepSky[0], equipmentNote: 42 }] } })],
    ['nontext description', (data: ReturnType<typeof payload>) => ({ ...data, catalog: { ...data.catalog, deepSky: [{ ...data.catalog.deepSky[0], description: { text: 'bad' } }] } })],
    ['unformattable source timestamp', (data: ReturnType<typeof payload>) => ({ ...data, sources: [{ ...data.sources[0], fetchedAt: 1e20 }] })],
  ])('rejects %s without poisoning the retry cache', async (_label, corrupt) => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify(corrupt(payload())))).mockResolvedValueOnce(new Response(JSON.stringify(payload())))
    const { fetchSkyCatalog } = await import('./astronomy-catalog')
    await expect(fetchSkyCatalog()).rejects.toThrow('unsupported data')
    expect((await fetchSkyCatalog()).catalog.version).toBe('fixture-v1')
  })
})
