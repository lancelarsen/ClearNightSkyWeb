const USER_AGENT = 'ClearNightSky/0.1 (https://github.com/lancelarsen/ClearNightSkyWeb)'
const MAX_BYTES = 3_000_000
const MAX_CACHE_BYTES = 12_000_000
type Entry = { body: string; expires: number }

export function upstreamUrl(input: string): { url: string; ttl: number } {
  const parsed = new URL(input, 'http://localhost')
  const params = parsed.searchParams
  if (parsed.pathname === '/api/nws/points') {
    if (!params.get('lat')?.trim() || !params.get('lon')?.trim()) throw new Error('Latitude and longitude are required.')
    const lat = Number(params.get('lat')), lon = Number(params.get('lon'))
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) throw new Error('Invalid coordinates.')
    return { url: `https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, ttl: 86_400_000 }
  }
  if (parsed.pathname === '/api/nws/grid') {
    const office = params.get('office') ?? '', x = params.get('x') ?? '', y = params.get('y') ?? ''
    if (!/^[A-Z]{3}$/.test(office) || !/^\d{1,3}$/.test(x) || !/^\d{1,3}$/.test(y)) throw new Error('Invalid forecast grid.')
    return { url: `https://api.weather.gov/gridpoints/${office}/${Number(x)},${Number(y)}`, ttl: 900_000 }
  }
  throw new Error('Unknown API route.')
}

class ProviderError extends Error { constructor(message: string, public status: number) { super(message) } }

async function download(url: string, ttl: number): Promise<Entry> {
  for (let attempt = 0; attempt < 2; attempt++) {
    // Older Worker compatibility dates reject redirect:'error' before sending.
    // Manual mode never follows; the non-OK branch below rejects every redirect.
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/geo+json' }, signal: AbortSignal.timeout(12_000), redirect: 'manual' })
    if ((response.status === 429 || response.status >= 500) && attempt === 0) {
      await response.body?.cancel()
      await new Promise(resolve => setTimeout(resolve, 1000))
      continue
    }
    if (!response.ok) {
      await response.body?.cancel()
      throw new ProviderError(response.status === 404 ? 'NWS forecast coverage is unavailable for this location.' : 'NWS is temporarily unavailable. Please try again.', response.status === 404 ? 404 : 502)
    }
    const reader = response.body?.getReader()
    if (!reader) throw new Error('NWS returned an empty response.')
    const decoder = new TextDecoder()
    const chunks: string[] = []; let size = 0
    while (true) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.length
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error('NWS response exceeded the supported size.') }
      chunks.push(decoder.decode(part.value, { stream: true }))
    }
    chunks.push(decoder.decode())
    const body = chunks.join('')
    JSON.parse(body)
    const maxAge = /(?:^|,)\s*max-age=(\d+)/.exec(response.headers.get('cache-control') ?? '')
    const expires = Date.now() + Math.min(ttl, maxAge ? Number(maxAge[1]) * 1000 : ttl)
    return { body, expires }
  }
  throw new Error('NWS is unavailable.')
}

export function createNwsHandler() {
  const cache = new Map<string, Entry>()
  const pending = new Map<string, Promise<Entry>>()
  let cacheBytes = 0
  const remove = (key: string) => {
    const entry = cache.get(key)
    if (entry) cacheBytes -= entry.body.length * 2
    cache.delete(key)
  }
  return async function handleNws(request: Request): Promise<Response> {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' })
  const errorResponse = (status: number, error: string) => new Response(JSON.stringify({ error }), { status, headers })
  if (request.method !== 'GET') { headers.set('Allow', 'GET'); return errorResponse(405, 'Only GET requests are supported.') }
  let target: ReturnType<typeof upstreamUrl>
  try { target = upstreamUrl(request.url) } catch (error) { return errorResponse(400, (error as Error).message) }
  try {
    let entry = cache.get(target.url)
    if (!entry || entry.expires <= Date.now()) {
      let work = pending.get(target.url)
      if (!work) {
        if (pending.size >= 4) throw new ProviderError('Too many requests. Please try again shortly.', 429)
        work = download(target.url, target.ttl).finally(() => pending.delete(target.url))
        pending.set(target.url, work)
      }
      entry = await work
      remove(target.url)
      while (cache.size && (cache.size >= 128 || cacheBytes + entry.body.length * 2 > MAX_CACHE_BYTES)) remove(cache.keys().next().value!)
      cache.set(target.url, entry)
      cacheBytes += entry.body.length * 2
    }
    headers.set('Cache-Control', `public, max-age=${Math.max(0, Math.floor((entry.expires - Date.now()) / 1000))}`)
    return new Response(entry.body, { headers })
  } catch (error) {
    return errorResponse(error instanceof ProviderError ? error.status : 502, error instanceof ProviderError ? error.message : 'NWS could not be reached. Please try again.')
  }
  }
}
