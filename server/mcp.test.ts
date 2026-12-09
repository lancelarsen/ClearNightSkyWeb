import type { AddressInfo } from 'node:net'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { afterEach, expect, it, vi } from 'vitest'
import { buildForecast } from '../src/domain/recommendations'
import { normalizeForecast } from '../src/services/providers'
import { createApiServer } from './api'
import { createWorker } from './worker'

const toolName = 'get_stargazing_forecast'
const now = new Date('2026-12-08T18:00:00Z')
const site = new URL('https://clearnightsky.test/mcp')
const madison = { country_code: 'US', name: 'Madison', admin1: 'Wisconsin', latitude: 43.0748, longitude: -89.3848,
  timezone: 'America/Chicago', id: 5261457 }
const grid = { properties: {
  updateTime: '2026-12-08T17:00:00Z',
  skyCover: { uom: 'wmoUnit:percent', values: [
    { validTime: '2026-12-08T18:00:00Z/P1D', value: 5 },
    { validTime: '2026-12-09T18:00:00Z/PT12H', value: null },
    { validTime: '2026-12-10T06:00:00Z/PT12H', value: 80 },
    { validTime: '2026-12-10T18:00:00Z/P1D', value: 0 },
  ] },
  temperature: { uom: 'wmoUnit:degC', values: [{ validTime: '2026-12-08T18:00:00Z/P3D', value: 0 }] },
  windSpeed: { uom: 'wmoUnit:km_h-1', values: [{ validTime: '2026-12-08T18:00:00Z/P3D', value: 16.09344 }] },
} }

function mockProviders() {
  const upstream = vi.fn(async (input: string) => {
    const url = new URL(input)
    if (url.hostname === 'geocoding-api.open-meteo.com') {
      const name = url.searchParams.get('name')
      if (name === 'Madison, WI') return Response.json({ results: [
        { ...madison, id: 1, name: 'Madison Park' }, madison,
      ] })
      if (name === '53703') return Response.json({ results: [madison] })
      return Response.json({})
    }
    if (url.href === 'https://api.weather.gov/points/43.0748,-89.3848') {
      return Response.json({ properties: { timeZone: madison.timezone, gridId: 'MKX', gridX: 12, gridY: 13 } })
    }
    if (url.href === 'https://api.weather.gov/gridpoints/MKX/12,13') return Response.json(grid)
    throw new Error('Unexpected upstream in MCP test')
  })
  vi.stubGlobal('fetch', upstream)
  return upstream
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

it('discovers one read-only tool in MCP 2026-07-28 and matches the two-night app forecast', async () => {
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(now)
  const upstream = mockProviders()
  const worker = createWorker({})
  const client = new Client({ name: 'forecast-test', version: '1.0.0' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  const transport = new StreamableHTTPClientTransport(site, { fetch: (input, init) => worker.fetch(new Request(input, init)) })
  try {
    await client.connect(transport)
    expect(client.getNegotiatedProtocolVersion()).toBe('2026-07-28')
    expect((await client.listTools()).tools).toEqual([expect.objectContaining({
      name: toolName,
      annotations: expect.objectContaining({ readOnlyHint: true, destructiveHint: false }),
      inputSchema: expect.objectContaining({ required: ['location'] }),
    })])
    const result = await client.callTool({ name: toolName, arguments: { location: 'Madison, WI' } })
    const expected = buildForecast(normalizeForecast(grid, {
      id: String(madison.id), name: 'Madison, Wisconsin', latitude: madison.latitude, longitude: madison.longitude,
      timeZone: madison.timezone,
    }), now.getTime())
    expect(expected.bestWindow?.nightDate).toBe('2026-12-10')
    expect(result.isError).not.toBe(true)
    const bestFirstNight = expected.nights[0].bestWindow!
    expect(result.structuredContent).toMatchObject({
      location: 'Madison, Wisconsin', timeZone: 'America/Chicago', forecastIssuedAtUtc: '2026-12-08T17:00:00.000Z',
      nights: [
        { observingDate: '2026-12-08', cloudCoverage: 'complete', cloudCoverPercent: { min: 5, max: 5 },
          temperatureF: { min: 32, max: 32 }, windMph: { min: 10, max: 10 }, precipitationChancePercent: null },
        { observingDate: '2026-12-09', cloudCoverage: 'partial', cloudCoverPercent: { min: 80, max: 80 }, bestWindow: null },
      ],
      bestWindow: { observingDate: '2026-12-08', startUtc: new Date(bestFirstNight.start).toISOString(),
        endUtc: new Date(bestFirstNight.end).toISOString(), averageCloudCoverPercent: 5 },
    })
    expect(await worker.fetch(new Request(new URL('/api/nws/grid?office=MKX&x=12&y=13', site))))
      .toHaveProperty('status', 200)
    expect(upstream).toHaveBeenCalledTimes(3)

    const invalidArgs = await client.callTool({ name: toolName, arguments: { location: '53703', nights: 8 } })
    expect(invalidArgs.isError).toBe(true)
    expect(upstream).toHaveBeenCalledTimes(3)
  } finally { await client.close() }
})

it('rejects browser origins and oversized requests before calling a provider', async () => {
  const upstream = mockProviders()
  const worker = createWorker({})
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }
  const blocked = await worker.fetch(new Request(site, { method: 'POST', headers: { ...headers, origin: 'https://other.test' }, body: '{}' }))
  expect(blocked.status).toBe(403)
  expect(blocked.headers.get('cache-control')).toBe('no-store')
  const oversized = await worker.fetch(new Request(site, { method: 'POST', headers, body: ' '.repeat(8193) }))
  expect(oversized.status).toBe(413)
  expect(upstream).not.toHaveBeenCalled()
})

it('serves a legacy MCP client over the local Node HTTP adapter', async () => {
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(now)
  const nativeFetch = globalThis.fetch
  mockProviders()
  const server = createApiServer()
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const endpoint = new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`)
  const client = new Client({ name: 'forecast-legacy-test', version: '1.0.0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(endpoint, { fetch: nativeFetch }))
    expect(client.getProtocolEra()).toBe('legacy')
    expect((await client.listTools()).tools.map(tool => tool.name)).toEqual([toolName])
    const result = await client.callTool({ name: toolName, arguments: { location: '53703', nights: 1 } })
    expect(result.isError).not.toBe(true)
    expect(result.structuredContent).toMatchObject({ location: 'Madison, Wisconsin', nights: [{ observingDate: '2026-12-08' }] })
  } finally {
    await client.close()
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
})
