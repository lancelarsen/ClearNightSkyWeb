import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { buildForecast } from '../src/domain/recommendations'
import type { TimeInterval, ViewingWindow } from '../src/domain/types'
import { fetchForecast, searchLocations } from '../src/services/providers'

const siteUrl = 'https://clearnightsky.ailabs.com/'
const maxGeocodingBytes = 64 * 1024
const zipCode = /^\d{5}$/
const cityAndState = /^[\p{L}\p{M}\d .’'-]+,\s*[\p{L}][\p{L}\p{M} .'-]*$/u
const iso = (time: number) => new Date(time).toISOString()
const interval = ({ start, end }: TimeInterval) => ({ startUtc: iso(start), endUtc: iso(end) })

function viewingWindow(window: ViewingWindow | null) {
  if (!window) return null
  return { observingDate: window.nightDate, ...interval(window), averageCloudCoverPercent: Math.round(window.meanCloudCover) }
}

function range(values: (number | null | undefined)[], convert = (value: number) => value) {
  const known = values.filter((value): value is number => typeof value === 'number')
  return known.length ? { min: Math.round(convert(Math.min(...known))), max: Math.round(convert(Math.max(...known))) } : null
}

async function readGeocoding(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(8_000)
  const response = await fetch(url, { redirect: 'manual', signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
  if (!response.ok || !response.body || Number(response.headers.get('content-length')) > maxGeocodingBytes) {
    await response.body?.cancel()
    throw new Error('Location lookup is unavailable.')
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let size = 0, body = ''
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > maxGeocodingBytes) throw new Error('Location response is too large.')
      body += decoder.decode(chunk.value, { stream: true })
    }
    return JSON.parse(body + decoder.decode())
  } finally {
    await reader.cancel()
  }
}

const toolError = (text: string) => ({ isError: true, content: [{ type: 'text' as const, text }] })
const cityKey = (value: string) => value.split(',')[0].trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
class CoverageUnavailable extends Error {}

export function createForecastMcpHandler(nws: (request: Request) => Promise<Response>) {
  let activeForecasts = 0
  const mcp = createMcpHandler(() => {
    const server = new McpServer({ name: 'clearnightsky', title: 'ClearNightSky', version: '1.0.0', websiteUrl: siteUrl })
    server.registerTool('get_stargazing_forecast', {
      title: 'Get Stargazing Forecast',
      description: 'Get the ClearNightSky forecast for the next observing nights at a US city and state or ZIP code. Includes astronomical darkness, cloud cover, Moon illumination, and the best clear viewing window. Convert the UTC times to the returned local time zone when reporting them.',
      inputSchema: z.strictObject({
        location: z.string().trim().max(100).refine(value => zipCode.test(value) || cityAndState.test(value), 'Enter a US city and state (such as Madison, WI) or a five-digit ZIP code.').describe('US city and state, such as Madison, WI, or a five-digit ZIP code.'),
        nights: z.number().int().min(1).max(7).default(2).describe('Number of observing nights, starting with the current or next observing night. Defaults to two.'),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async ({ location, nights }, context) => {
      if (activeForecasts >= 4) return toolError('ClearNightSky is busy. Try again shortly.')
      activeForecasts++
      try {
        const signal = context.mcpReq.signal
        const matches = await searchLocations(location, signal, readGeocoding)
        const candidates = zipCode.test(location) ? matches : matches.filter(match => cityKey(match.name) === cityKey(location))
        if (candidates.length === 0) return toolError('No matching US location was found. Check the city and state or try a five-digit ZIP code.')
        if (candidates.length > 1) return toolError('That location matched more than one place. Try a ZIP code or specify the city and state.')

        const forecast = await fetchForecast(candidates[0], signal, async path => {
          signal.throwIfAborted()
          const response = await nws(new Request(new URL(path, siteUrl)))
          if (response.status === 404) throw new CoverageUnavailable()
          if (!response.ok) throw new Error('NWS is unavailable.')
          return response.json()
        })
        const now = Date.now()
        const outlook = buildForecast(forecast, now, undefined, nights)
        const result = {
          location: forecast.location.name,
          timeZone: forecast.location.timeZone,
          forecastIssuedAtUtc: iso(forecast.issuedAt),
          checkedAtUtc: iso(now),
          sources: {
            forecast: { name: 'National Weather Service', url: 'https://www.weather.gov/' },
            geocoding: { name: 'Open-Meteo and GeoNames', url: 'https://open-meteo.com/en/docs/geocoding-api' },
            clearNightSky: siteUrl,
          },
          nights: outlook.nights.map(night => {
            const darkRows = night.rows.filter(row => row.isDark && row.start >= now)
            return {
              observingDate: night.date,
              darkness: night.darkness,
              remainingDarkness: night.darkIntervals.map(interval),
              cloudCoverage: night.coverage,
              cloudCoverPercent: range(darkRows.map(row => row.cloudCover)),
              temperatureF: range(darkRows.map(row => row.temperatureC), celsius => celsius * 9 / 5 + 32),
              windMph: range(darkRows.map(row => row.windSpeedKmh), kmh => kmh / 1.609344),
              precipitationChancePercent: range(darkRows.map(row => row.precipitationProbability)),
              moonIlluminationPercent: night.moonIllumination === null ? null : Math.round(night.moonIllumination * 100),
              bestWindow: viewingWindow(night.bestWindow),
            }
          }),
          bestWindow: viewingWindow(outlook.bestWindow),
        }
        return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result }
      } catch (error) {
        if (error instanceof CoverageUnavailable) return toolError('NWS forecast coverage is unavailable for that location.')
        return toolError('ClearNightSky could not load a forecast for that location. Try again shortly.')
      } finally {
        activeForecasts--
      }
    })
    return server
  }, { maxRequestBodySize: 8 * 1024 })

  return async (request: Request): Promise<Response> => {
    const response = request.headers.has('Origin')
      ? new Response('Origin is not allowed.', { status: 403 })
      : await mcp.fetch(request)
    const headers = new Headers(response.headers)
    headers.set('Cache-Control', 'no-store')
    headers.set('X-Content-Type-Options', 'nosniff')
    return new Response(response.body, { status: response.status, headers })
  }
}
