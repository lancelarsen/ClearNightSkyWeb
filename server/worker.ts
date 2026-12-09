import { createNwsHandler } from './nws'
import { createAstronomyHandler } from './astronomy'
import { createForecastMcpHandler } from './mcp'

export interface Asset { body: string; contentType: string; encoding?: 'base64' }

/** Build-time assets are embedded by the Sites build; no runtime filesystem or bindings. */
export function createWorker(assets: Readonly<Record<string, Asset>>) {
  const nws = createNwsHandler()
  const astronomy = createAstronomyHandler()
  const mcp = createForecastMcpHandler(nws)
  return {
    async fetch(request: Request): Promise<Response> {
      const path = new URL(request.url).pathname
      if (path === '/mcp') return mcp(request)
      if (path.startsWith('/api/astronomy/')) return astronomy(request)
      if (path.startsWith('/api/')) return nws(request)
      const headers = new Headers({
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Permissions-Policy': 'geolocation=(self)',
      })
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        headers.set('Allow', 'GET, HEAD')
        return new Response('Method not allowed', { status: 405, headers })
      }
      const key = path === '/' ? '/index.html' : path
      const asset = Object.hasOwn(assets, key) ? assets[key] : undefined
      if (!asset) return new Response('Not found', { status: 404, headers })
      headers.set('Content-Type', asset.contentType)
      headers.set('Cache-Control', key === '/index.html' ? 'no-store' : key.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
      const body = request.method === 'HEAD' ? null : asset.encoding === 'base64'
        ? Uint8Array.from(atob(asset.body), character => character.charCodeAt(0)) : asset.body
      return new Response(body, { headers })
    },
  }
}
