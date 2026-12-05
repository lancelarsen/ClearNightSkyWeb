import { createAstronomyHandler } from '../server/astronomy'

const start = Date.now()
const response = await createAstronomyHandler()(new Request('https://test/api/astronomy/catalog'))
const data = await response.json()
console.log(JSON.stringify({ status: response.status, elapsedMs: Date.now() - start,
  bytes: JSON.stringify(data).length, targets: data.catalog.deepSky.length,
  meteors: data.catalog.meteors.map((item: { name: string; peakPrecision: string }) => ({ name: item.name, peakPrecision: item.peakPrecision })),
  sources: data.sources }, null, 2))
