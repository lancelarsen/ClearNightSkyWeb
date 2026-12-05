import snapshot from '../src/data/automatic-astronomy.json'
import type { CatalogResponse, CatalogSource } from '../src/domain/catalog-sources'
import type { FixedTarget, MeteorShower } from '../src/domain/night-highlights'
import { DAY, IMO_URL, OPENNGC_ADDENDUM_URL, OPENNGC_URL, parseImoCalendar, parseOpenNgc } from './astronomy-import'

const USER_AGENT = 'ClearNightSky/0.1 (https://github.com/lancelarsen/ClearNightSkyWeb)'
const SOURCE_URL = 'https://github.com/mattiaverga/OpenNGC'
const sourceLink = [{ label: 'OpenNGC', url: SOURCE_URL }]
type SourceState<T> = { data: T; version: string; fetchedAt: number; checkedAt: number | null; status: CatalogSource['status']; failed: boolean }
type MeteorData = ReturnType<typeof parseImoCalendar>
type Options = { fetcher?: typeof fetch; now?: () => number; fallback?: CatalogResponse }

export function bundledCatalog(): CatalogResponse {
  const targets: FixedTarget[] = snapshot.targets.map(row => ({ id: row[0] as string, name: row[1] as string,
    kind: row[2] as FixedTarget['kind'], raHours: row[3] as number, decDegrees: row[4] as number,
    magnitude: row[5] as number | null, ...(row[6] ? { angularSizeArcmin: row[6] as [number, number] } : {}),
    equipmentNote: row[7] as string, sources: sourceLink }))
  const meteors = snapshot.meteors as MeteorShower[]
  const coverage = meteors.map(item => item.active)
  return { schemaVersion: 1, catalog: { version: snapshot.openngcVersion, meteorCoverage: { start: 0, end: 0 },
    meteorCoverageIntervals: coverage, deepSky: targets, meteors }, sources: [
    { id: 'openngc', status: 'bundled', sourceUrl: SOURCE_URL, license: 'CC BY-SA 4.0', sourceVersion: snapshot.openngcVersion,
      fetchedAt: snapshot.fetchedAt, checkedAt: null, stale: true, coverage: [], recordCount: targets.length },
    { id: 'imo', status: 'bundled', sourceUrl: IMO_URL, sourceVersion: snapshot.imoVersion,
      fetchedAt: snapshot.fetchedAt, checkedAt: null, stale: true, coverage, recordCount: meteors.length },
  ] }
}

/** Fixed destinations, bounded streaming, redirects rejected; no visitor coordinates leave here. */
async function download(fetcher: typeof fetch, url: string, maxBytes: number, previous?: { body: string; etag: string | null }) {
  const response = await fetcher(url, { redirect: 'manual', signal: AbortSignal.timeout(12_000),
    headers: { 'User-Agent': USER_AGENT, Accept: url === IMO_URL ? 'text/html' : 'text/plain', ...(previous?.etag ? { 'If-None-Match': previous.etag } : {}) } })
  if (response.status === 304 && previous) { await response.body?.cancel(); return { ...previous, notModified: true } }
  if (!response.ok || Number(response.headers.get('content-length') ?? 0) > maxBytes) {
    await response.body?.cancel(); throw new Error('Astronomy source unavailable.')
  }
  const reader = response.body?.getReader()
  if (!reader) throw new Error('Empty astronomy source.')
  const chunks: string[] = [], decoder = new TextDecoder(); let count = 0
  while (true) {
    const part = await reader.read()
    if (part.done) break
    count += part.value.byteLength
    if (count > maxBytes) { await reader.cancel(); throw new Error('Astronomy source too large.') }
    chunks.push(decoder.decode(part.value, { stream: true }))
  }
  chunks.push(decoder.decode())
  return { body: chunks.join(''), etag: response.headers.get('etag'), notModified: false }
}

/** Isolate-local daily refresh; bundled data survives cold starts. No paid binding or service. */
export function createAstronomyHandler(options: Options = {}) {
  const fetcher = options.fetcher ?? fetch, now = options.now ?? Date.now, fallback = options.fallback ?? bundledCatalog()
  const openSource = fallback.sources.find(source => source.id === 'openngc')!
  const imoSource = fallback.sources.find(source => source.id === 'imo')!
  let open: SourceState<FixedTarget[]> = { data: fallback.catalog.deepSky, version: openSource.sourceVersion ?? 'bundled',
    fetchedAt: openSource.fetchedAt ?? 0, checkedAt: null, status: 'bundled', failed: false }
  let imo: SourceState<MeteorData> = { data: { meteors: fallback.catalog.meteors, coverage: fallback.catalog.meteorCoverageIntervals ?? [], version: imoSource.sourceVersion ?? 'bundled' },
    version: imoSource.sourceVersion ?? 'bundled', fetchedAt: imoSource.fetchedAt ?? 0, checkedAt: null, status: 'bundled', failed: false }
  let nextCheck = 0, pending: Promise<void> | null = null
  const raw = new Map<string, { body: string; etag: string | null }>()
  async function refresh() {
    const checkedAt = now()
    const openWork = async () => {
      try {
        const [main, addendum] = await Promise.all([download(fetcher, OPENNGC_URL, 5_000_000, raw.get(OPENNGC_URL)), download(fetcher, OPENNGC_ADDENDUM_URL, 300_000, raw.get(OPENNGC_ADDENDUM_URL))])
        const data = [...parseOpenNgc(main.body), ...parseOpenNgc(addendum.body)]
        if (data.length < 10_000 || data.length > 20_000 || new Set(data.map(item => item.id)).size !== data.length) throw new Error('Incomplete catalogue.')
        raw.set(OPENNGC_URL, main); raw.set(OPENNGC_ADDENDUM_URL, addendum)
        const version = main.etag && addendum.etag ? `${main.etag}|${addendum.etag}`
          : Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(main.body + addendum.body))), value => value.toString(16).padStart(2, '0')).join('')
        open = { data, version,
          fetchedAt: main.notModified && addendum.notModified ? open.fetchedAt : checkedAt, checkedAt, status: 'live', failed: false }
      } catch { open = { ...open, checkedAt, failed: true } }
    }
    const imoWork = async () => {
      try {
        const page = await download(fetcher, IMO_URL, 1_000_000, raw.get(IMO_URL))
        const data = parseImoCalendar(page.body)
        // Reject pages with no still-relevant facts; never roll their dates forward.
        if (!data.meteors.some(item => item.active.end > checkedAt)) throw new Error('Expired calendar.')
        raw.set(IMO_URL, page)
        imo = { data, version: data.version, fetchedAt: page.notModified ? imo.fetchedAt : checkedAt, checkedAt, status: 'live', failed: false }
      } catch { imo = { ...imo, checkedAt, failed: true } }
    }
    await Promise.all([openWork(), imoWork()])
  }
  return async (request: Request): Promise<Response> => {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=3600' }
    if (request.method !== 'GET') return new Response(JSON.stringify({ error: 'Only GET requests are supported.' }), { status: 405, headers: { ...headers, Allow: 'GET', 'Cache-Control': 'no-store' } })
    const url = new URL(request.url)
    if (url.pathname !== '/api/astronomy/catalog' || url.search) return new Response(JSON.stringify({ error: 'Unknown astronomy route.' }), { status: 400, headers: { ...headers, 'Cache-Control': 'no-store' } })
    const current = now()
    const refreshed = current >= nextCheck
    if (refreshed && !pending) {
      nextCheck = current + DAY
      pending = refresh().finally(() => { pending = null })
    }
    if (pending) await pending
    const meteors = imo.data.meteors.filter(item => item.active.end > current && item.active.start < current + 8 * DAY)
    const coverage = meteors.map(item => item.active)
    const status = <T,>(entry: SourceState<T>): CatalogSource['status'] => entry.status === 'bundled' ? 'bundled' : refreshed && !entry.failed ? 'live' : 'cached'
    const result: CatalogResponse = { schemaVersion: 1,
      catalog: { version: `${open.version}:${imo.version}`, deepSky: open.data, meteors,
        meteorCoverage: { start: 0, end: 0 }, meteorCoverageIntervals: coverage },
      sources: [
        { id: 'openngc', status: open.data.length ? status(open) : 'unavailable', sourceUrl: SOURCE_URL, license: 'CC BY-SA 4.0', sourceVersion: open.version,
          fetchedAt: open.fetchedAt || null, checkedAt: open.checkedAt, stale: open.failed || current - (open.checkedAt ?? open.fetchedAt) > DAY, coverage: [], recordCount: open.data.length },
        { id: 'imo', status: meteors.length ? status(imo) : 'unavailable', sourceUrl: IMO_URL, sourceVersion: imo.version,
          fetchedAt: imo.fetchedAt || null, checkedAt: imo.checkedAt, stale: imo.failed || current - (imo.checkedAt ?? imo.fetchedAt) > DAY, coverage, recordCount: meteors.length },
      ] }
    return new Response(JSON.stringify(result), { headers })
  }
}
