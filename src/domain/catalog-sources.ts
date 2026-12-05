import type { SkyCatalog } from './night-highlights'
import type { TimeInterval } from './types'

export interface CatalogSource {
  id: 'openngc' | 'imo'
  status: 'live' | 'cached' | 'bundled' | 'unavailable'
  sourceUrl: string
  license?: string
  sourceVersion?: string
  fetchedAt: number | null
  checkedAt: number | null
  stale: boolean
  coverage: TimeInterval[]
  recordCount: number
}
export interface CatalogResponse {
  schemaVersion: 1
  catalog: SkyCatalog
  sources: CatalogSource[]
}
