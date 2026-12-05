import { createServer } from 'node:http'
import { createNwsHandler } from './nws'
import { createAstronomyHandler } from './astronomy'
export { upstreamUrl } from './nws'

/** Node is only the local transport. The same Web API handler runs in the Worker. */
export function createApiServer() {
  const handler = createNwsHandler()
  const astronomy = createAstronomyHandler()
  return createServer((req, res) => {
    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET', 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify({ error: 'Only GET requests are supported.' }))
      return
    }
    const request = new Request(new URL(req.url ?? '/', 'http://localhost'), { method: req.method ?? 'GET' })
    const route = new URL(request.url).pathname.startsWith('/api/astronomy/') ? astronomy : handler
    void route(request).then(async response => {
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    }).catch(() => {
      res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ error: 'The forecast service is unavailable.' }))
    })
  })
}
