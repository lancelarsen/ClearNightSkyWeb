import { createApiServer } from './api.js'
const port = Number(process.env.PORT ?? 3001)
createApiServer().listen(port, '127.0.0.1', () => console.log(`ClearNightSky API listening on http://127.0.0.1:${port}`))
