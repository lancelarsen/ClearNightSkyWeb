// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { createApiServer, upstreamUrl } from './api'
import type { AddressInfo } from 'node:net'
afterEach(() => vi.unstubAllGlobals())
it('only builds fixed NWS upstreams from bounded parameters', () => {
  expect(upstreamUrl('/api/nws/points?lat=43.0748&lon=-89.3848').url).toBe('https://api.weather.gov/points/43.0748,-89.3848')
  for (const url of ['/api/nws/points?lat=999&lon=0', '/api/nws/points?lat=NaN&lon=0', '/api/nws/grid?office=https://evil&x=1&y=1', '/api/nws/grid?office=MKX&x=1000&y=1', '/api/proxy?url=https://evil']) expect(() => upstreamUrl(url)).toThrow()
})
it('sends identifying headers and coalesces cached requests', async () => {
  const nativeFetch = globalThis.fetch
  const upstream = vi.fn().mockResolvedValue(new Response('{"properties":{}}', { headers: { 'cache-control': 'public, max-age=60' } }))
  vi.stubGlobal('fetch', upstream)
  const server = createApiServer()
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  try {
    const first = await nativeFetch(`${base}/api/nws/grid?office=MKX&x=12&y=13`)
    expect(first.status).toBe(200)
    expect(await first.json()).toEqual({ properties: {} })
    expect((await nativeFetch(`${base}/api/nws/grid?office=MKX&x=12&y=13`)).status).toBe(200)
    expect(upstream).toHaveBeenCalledTimes(1)
    expect(upstream.mock.calls[0][1].headers['User-Agent']).toContain('ClearNightSky')
    expect(upstream.mock.calls[0][1].redirect).toBe('manual')
    expect((await nativeFetch(`${base}/api/nws/points?lat=1&lon=1`, { method: 'POST' })).status).toBe(405)
  } finally { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())) }
})
