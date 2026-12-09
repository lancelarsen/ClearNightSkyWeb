import { createServer } from 'node:http'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream as NodeReadableStream } from 'node:stream/web'
import { createNwsHandler } from './nws'
import { createAstronomyHandler } from './astronomy'
import { createForecastMcpHandler } from './mcp'
export { upstreamUrl } from './nws'

/** Node is only the local transport. The same Web API handler runs in the Worker. */
export function createApiServer() {
  const handler = createNwsHandler()
  const astronomy = createAstronomyHandler()
  const mcp = createForecastMcpHandler(handler)
  return createServer((req, res) => {
    let url: URL
    try {
      url = new URL(req.url ?? '/', 'http://localhost')
    } catch {
      res.writeHead(400, { 'Cache-Control': 'no-store' }).end('Invalid request URL.')
      return
    }
    if (url.pathname === '/mcp') {
      const port = req.socket.localPort
      if (req.headers.host !== `localhost:${port}` && req.headers.host !== `127.0.0.1:${port}`) {
        res.writeHead(403, { 'Cache-Control': 'no-store' }).end('Host is not allowed.')
        return
      }
      let request: Request
      try {
        const body = req.method === 'POST' ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined
        const headers = new Headers()
        for (let index = 0; index < req.rawHeaders.length; index += 2) {
          headers.append(req.rawHeaders[index], req.rawHeaders[index + 1])
        }
        request = new Request(url, { method: req.method, headers, body, ...(body ? { duplex: 'half' } : {}) })
      } catch {
        res.writeHead(400, { 'Cache-Control': 'no-store' }).end('Invalid MCP request.')
        return
      }
      void mcp(request).then(async response => {
        res.writeHead(response.status, Object.fromEntries(response.headers))
        if (response.body) await pipeline(Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>), res)
        else res.end()
      }).catch(() => {
        if (res.headersSent) res.destroy()
        else res.writeHead(500, { 'Cache-Control': 'no-store' }).end('MCP service is unavailable.')
      })
      return
    }
    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET', 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify({ error: 'Only GET requests are supported.' }))
      return
    }
    const request = new Request(url, { method: req.method ?? 'GET' })
    const route = url.pathname.startsWith('/api/astronomy/') ? astronomy : handler
    void route(request).then(async response => {
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    }).catch(() => {
      res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ error: 'The forecast service is unavailable.' }))
    })
  })
}
