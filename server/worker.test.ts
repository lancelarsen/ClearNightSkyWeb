import { afterEach, expect, it, vi } from 'vitest'
import { createWorker } from './worker'
import { createNwsHandler } from './nws'

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
const request = (x = 1) => new Request(`https://clearnightsky.test/api/nws/grid?office=MKX&x=${x}&y=1`)
const payload = () => new Response('{"properties":{}}', { headers: { 'Cache-Control': 'max-age=60' } })

it('serves exact embedded text assets, HEAD and safe missing-asset responses', async () => {
  const app = createWorker({ '/index.html': { body: '<main>Sky</main>', contentType: 'text/html; charset=utf-8' }, '/assets/app-123.js': { body: 'export {}', contentType: 'text/javascript' } })
  const home = await app.fetch(new Request('https://clearnightsky.test/'))
  expect(await home.text()).toBe('<main>Sky</main>')
  expect(home.headers.get('Cache-Control')).toBe('no-cache')
  expect(home.headers.get('X-Content-Type-Options')).toBe('nosniff')
  expect(home.headers.get('Referrer-Policy')).toBe('no-referrer')
  expect(home.headers.get('Permissions-Policy')).toBe('geolocation=(self)')
  const head = await app.fetch(new Request('https://clearnightsky.test/assets/app-123.js', { method: 'HEAD' }))
  expect(await head.text()).toBe('')
  expect(head.headers.get('Cache-Control')).toContain('immutable')
  expect((await app.fetch(new Request('https://clearnightsky.test/toString'))).status).toBe(404)
  expect((await app.fetch(new Request('https://clearnightsky.test/missing.js'))).status).toBe(404)
  expect((await app.fetch(new Request('https://clearnightsky.test/', { method: 'POST' }))).status).toBe(405)
})

it('routes NWS through the shared handler without credentials or arbitrary upstreams', async () => {
  const upstream = vi.fn().mockImplementation(payload); vi.stubGlobal('fetch', upstream)
  const app = createWorker({})
  expect((await app.fetch(request())).status).toBe(200)
  expect(upstream.mock.calls[0][0]).toBe('https://api.weather.gov/gridpoints/MKX/1,1')
  expect(upstream.mock.calls[0][1].headers['User-Agent']).toContain('ClearNightSky')
  expect(upstream.mock.calls[0][1].redirect).toBe('manual')
  expect((await app.fetch(new Request('https://clearnightsky.test/api/proxy?url=https://evil.test'))).status).toBe(400)
  expect(upstream).toHaveBeenCalledTimes(1)
})

it('works with legacy Worker redirect modes while refusing to follow upstream redirects', async () => {
  const upstream = vi.fn().mockImplementation((_url: string, options: RequestInit) => {
    if (options.redirect === 'error') throw new TypeError('Unsupported redirect mode')
    return Promise.resolve(payload())
  })
  vi.stubGlobal('fetch', upstream)
  const handler = createNwsHandler()
  expect((await handler(request())).status).toBe(200)
  upstream.mockImplementation(() => Promise.resolve(new Response('', { status: 302, headers: { Location: 'https://untrusted.example/private' } })))
  const redirected = await handler(request(2))
  expect(redirected.status).toBe(502)
  expect(upstream).toHaveBeenCalledTimes(2)
  expect(upstream.mock.calls.every(call => call[0].startsWith('https://api.weather.gov/'))).toBe(true)
  expect(await redirected.text()).not.toContain('untrusted.example')
})

it('serves embedded binary bytes exactly and skips decoding on HEAD', async () => {
  const app = createWorker({
    '/sky.png': { body: 'iVBORw0KGgo=', contentType: 'image/png', encoding: 'base64' },
    '/head.png': { body: 'intentionally invalid base64!', contentType: 'image/png', encoding: 'base64' },
  })
  const response = await app.fetch(new Request('https://clearnightsky.test/sky.png'))
  expect(response.headers.get('Content-Type')).toBe('image/png')
  expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  const head = await app.fetch(new Request('https://clearnightsky.test/head.png', { method: 'HEAD' }))
  expect(head.status).toBe(200)
  expect(await head.text()).toBe('')
})

it('coalesces duplicate in-flight requests and rejects a fifth distinct request', async () => {
  const release: (() => void)[] = []
  const upstream = vi.fn().mockImplementation(() => new Promise(resolve => release.push(() => resolve(payload()))))
  vi.stubGlobal('fetch', upstream)
  const handler = createNwsHandler()
  const waiting = [handler(request(1)), handler(request(1)), handler(request(2)), handler(request(3)), handler(request(4))]
  const overload = await handler(request(5))
  expect(overload.status).toBe(429)
  expect(overload.headers.get('Cache-Control')).toBe('no-store')
  expect(upstream).toHaveBeenCalledTimes(4)
  release.forEach(done => done())
  expect((await Promise.all(waiting)).every(response => response.status === 200)).toBe(true)
  await handler(request(1))
  expect(upstream).toHaveBeenCalledTimes(4)
})

it('expires cached responses, isolates handler sessions, and bounds cache bytes', async () => {
  vi.useFakeTimers(); vi.setSystemTime(100000)
  const upstream = vi.fn().mockImplementation(payload); vi.stubGlobal('fetch', upstream)
  const handler = createNwsHandler()
  await handler(request()); await handler(request())
  expect(upstream).toHaveBeenCalledTimes(1)
  vi.setSystemTime(161000); await handler(request())
  await createNwsHandler()(request())
  expect(upstream).toHaveBeenCalledTimes(3)
  upstream.mockImplementation(() => new Response(JSON.stringify({ data: 'a'.repeat(2_000_000) })))
  await handler(request(10)); await handler(request(11)); await handler(request(12))
  await handler(request(10))
  expect(upstream).toHaveBeenCalledTimes(7)
})

it('rejects oversized and malformed upstream bodies without caching them', async () => {
  const upstream = vi.fn().mockImplementationOnce(() => new Response('x'.repeat(3_000_001)))
    .mockImplementationOnce(() => new Response('not json')).mockImplementation(payload)
  vi.stubGlobal('fetch', upstream)
  const handler = createNwsHandler()
  expect((await handler(request())).status).toBe(502)
  expect((await handler(request())).status).toBe(502)
  expect((await handler(request())).status).toBe(200)
  expect(upstream).toHaveBeenCalledTimes(3)
})

it('retries a transient status once and releases failed pending work', async () => {
  vi.useFakeTimers()
  const upstream = vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })).mockResolvedValueOnce(payload())
    .mockRejectedValueOnce(new Error('private upstream detail')).mockImplementation(payload)
  vi.stubGlobal('fetch', upstream)
  const handler = createNwsHandler()
  const first = handler(request())
  await vi.advanceTimersByTimeAsync(1000)
  expect((await first).status).toBe(200)
  const failed = await handler(request(2))
  expect(failed.status).toBe(502)
  expect(await failed.text()).not.toContain('private upstream detail')
  expect((await handler(request(2))).status).toBe(200)
  expect(upstream).toHaveBeenCalledTimes(4)
})
