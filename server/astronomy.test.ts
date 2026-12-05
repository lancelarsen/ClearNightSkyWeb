import { describe, expect, it, vi } from 'vitest'
import { bundledCatalog, createAstronomyHandler } from './astronomy'
import { DAY, IMO_URL, OPENNGC_ADDENDUM_URL, OPENNGC_URL, parseImoCalendar, parseOpenNgc } from './astronomy-import'

const header = 'Name;Type;RA;Dec;MajAx;MinAx;V-Mag;M;Common names'
const row = (id = 'NGC0001', magnitude = '12') => `${id};G;00:08:27.05;+27:43:03.6;10;5;${magnitude};;`
function page(showers: unknown[], renderedOn = '2026-11-30') {
  const table: unknown[] = []
  const pack = (value: unknown): number => {
    const index = table.length; table.push(null)
    table[index] = Array.isArray(value) ? value.map(pack)
      : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [`_${pack(key)}`, pack(item)])) : value
    return index
  }
  pack({ loaderData: { 'pages/calendar/index': { showers, renderedOn } } })
  return `<script>window.__reactRouterContext.streamController.enqueue(${JSON.stringify(JSON.stringify(table))})</script>`
}
const shower = { id: 'quadrantids', name: 'Quadrantids', nextPeak: { year: 2027, start: '01-03', end: '01-04' }, activity: { start: '12-28', end: '01-12' } }
const request = () => new Request('https://example.com/api/astronomy/catalog')

describe('free astronomy importers', () => {
  it('normalizes units, retains missing magnitudes, and excludes duplicate/nonexistent classes', () => {
    const data = parseOpenNgc(`${header}\n${row('NGC0001', '')}\nNGC0002;Dup;;;;;;;\nNGC0003;NonEx;;;;;;;`)
    expect(data).toHaveLength(1)
    expect(data[0].raHours).toBeCloseTo(0.14084722)
    expect(data[0].decDegrees).toBeCloseTo(27.7176666)
    expect(data[0].magnitude).toBeNull()
    expect(data[0].angularSizeArcmin).toEqual([10, 5])
  })
  it('handles quoted CSV names and upstream rounding; rejects broken schema and impossible coordinates', () => {
    const data = parseOpenNgc(`${header}\nIC3322A;G;12:25:42.56;+07:12:60.0;3.58;0.52;12;;"A; Name"`)
    expect(data[0].decDegrees).toBeCloseTo(7.2166667)
    expect(data[0].name).toContain('A; Name')
    expect(() => parseOpenNgc('Name;RA\na;00:00:00')).toThrow()
    expect(() => parseOpenNgc(`${header}\n${row().replace('00:08:27.05', '25:00:00')}`)).toThrow()
  })
  it('bounds CSV allocations during scanning and rejects inherited object kinds', () => {
    expect(() => parseOpenNgc('row\n'.repeat(20_001))).toThrow('catalogue size')
    expect(() => parseOpenNgc(';'.repeat(101))).toThrow('CSV columns')
    expect(() => parseOpenNgc('x'.repeat(65_537))).toThrow('CSV field')
    expect(parseOpenNgc(`${header}\n${row().replace(';G;', ';constructor;')}\n${row('NGC0002').replace(';G;', ';__proto__;')}`)).toEqual([])
  })
  it('uses explicit annual meteor dates across December/January without extrapolation or fake radiants', () => {
    const result = parseImoCalendar(page([shower]))
    expect(result.meteors[0].active).toEqual({ start: Date.parse('2026-12-28Z'), end: Date.parse('2027-01-13Z') })
    expect(result.meteors[0].peak).toEqual({ start: Date.parse('2027-01-03Z'), end: Date.parse('2027-01-05Z') })
    expect(result.meteors[0].radiant).toBeUndefined()
    expect(result.version).toBe('2026-11-30')
    expect(result.coverage).toEqual([result.meteors[0].active])
  })
  it('rejects changed/invalid calendar structures without evaluating scripts or accepting cyclic references', () => {
    expect(() => parseImoCalendar('<script>globalThis.pwned=true</script>')).toThrow()
    expect(() => parseImoCalendar(page([{ ...shower, nextPeak: { ...shower.nextPeak, end: '02-31' } }]))).toThrow()
    expect(() => parseImoCalendar('streamController.enqueue("[[0]]")')).toThrow()
    expect(() => parseImoCalendar(page([{ ...shower, name: '<script>bad</script>' }]))).toThrow()
    expect(() => parseImoCalendar(page([shower, shower]))).toThrow('Duplicate IMO')
    expect(() => parseImoCalendar(page([shower], '2026-02-31'))).toThrow('Invalid IMO date')
  })
  it('bundles more than 12 targets including addendum M45 without filling missing magnitudes', () => {
    const bundle = bundledCatalog()
    expect(bundle.catalog.deepSky.length).toBeGreaterThan(10_000)
    expect(bundle.catalog.deepSky.some(item => item.name.includes('M45'))).toBe(true)
    expect(bundle.catalog.deepSky.some(item => item.magnitude === null)).toBe(true)
  })
  it('bounds destinations, methods, and parameters without making upstream requests', async () => {
    const fetcher = vi.fn<typeof fetch>(), handler = createAstronomyHandler({ fetcher })
    expect((await handler(new Request('https://example.com/api/astronomy/catalog?url=https://evil.test'))).status).toBe(400)
    expect((await handler(new Request('https://example.com/api/astronomy/catalog', { method: 'POST' }))).status).toBe(405)
    expect(fetcher).not.toHaveBeenCalled()
  })
  it('shares refreshes, keeps independent last good sources on outages, retries only after a day, and expires meteor extracts', async () => {
    let instant = Date.parse('2026-12-29T00:00:00Z'), fail = false
    const main = `${header}\n${Array.from({ length: 10_000 }, (_, i) => row(`NGC${String(i).padStart(5, '0')}`)).join('\n')}`
    const fetcher = vi.fn<typeof fetch>(async input => {
      if (fail) throw new Error('offline')
      const url = String(input)
      if (url === IMO_URL) return new Response(page([shower]))
      return new Response(url === OPENNGC_URL ? main : header, { headers: { ETag: 'v1' } })
    })
    const handler = createAstronomyHandler({ fetcher, now: () => instant })
    const responses = await Promise.all([handler(request()), handler(request())])
    const first = await responses[0].json()
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(first.catalog.meteors).toHaveLength(1)
    expect(first.sources.map((source: { status: string }) => source.status)).toEqual(['live', 'live'])
    await handler(request()); expect(fetcher).toHaveBeenCalledTimes(3)
    instant += DAY + 1; fail = true
    const stale = await (await handler(request())).json()
    expect(stale.sources.every((source: { stale: boolean }) => source.stale)).toBe(true)
    expect(stale.catalog.deepSky).toHaveLength(10_000)
    expect(stale.catalog.meteors).toHaveLength(1)
    expect(stale.sources[0].fetchedAt).toBe(first.sources[0].fetchedAt)
    instant = Date.parse('2027-02-01T00:00:00Z')
    const expired = await (await handler(request())).json()
    expect(expired.catalog.meteors).toEqual([])
    expect(expired.sources[1].status).toBe('unavailable')
  })
  it('falls back independently on redirects, oversized sources and malformed partial imports', async () => {
    const fetcher = vi.fn<typeof fetch>(async input => String(input) === IMO_URL ? new Response('bad')
      : String(input) === OPENNGC_ADDENDUM_URL ? new Response('', { status: 302, headers: { Location: 'https://evil.test' } })
        : new Response('too large', { headers: { 'Content-Length': '5000001' } }))
    const result = await (await createAstronomyHandler({ fetcher })(request())).json()
    expect(result.catalog.deepSky.length).toBeGreaterThan(10_000)
    expect(result.sources[0].status).toBe('bundled')
    expect(result.sources[0].stale).toBe(true)
    for (const call of fetcher.mock.calls) expect(call[1]?.redirect).toBe('manual')
  })
  it('revalidates with ETags and advances checked time without changing fetched time on 304', async () => {
    let instant = Date.parse('2026-12-29T00:00:00Z')
    const main = `${header}\n${Array.from({ length: 10_000 }, (_, i) => row(`NGC${String(i).padStart(5, '0')}`)).join('\n')}`
    const fetcher = vi.fn<typeof fetch>(async (input, init) => {
      if (new Headers(init?.headers).has('If-None-Match')) return new Response(null, { status: 304 })
      return new Response(String(input) === IMO_URL ? page([shower]) : String(input) === OPENNGC_URL ? main : header,
        { headers: { ETag: 'v1' } })
    })
    const handler = createAstronomyHandler({ fetcher, now: () => instant })
    const first = await (await handler(request())).json()
    instant += DAY + 1
    const next = await (await handler(request())).json()
    expect(next.sources[0].fetchedAt).toBe(first.sources[0].fetchedAt)
    expect(next.sources[1].fetchedAt).toBe(first.sources[1].fetchedAt)
    expect(next.sources[0].checkedAt).toBe(instant)
    expect(next.sources.every((source: { stale: boolean }) => !source.stale)).toBe(true)
  })
  it('enforces the streaming size cap when content-length is missing', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response(new Uint8Array(5_000_001)))
    const result = await (await createAstronomyHandler({ fetcher })(request())).json()
    expect(result.sources.every((source: { stale: boolean }) => source.stale)).toBe(true)
    expect(result.catalog.deepSky.length).toBeGreaterThan(10_000)
  })
})
