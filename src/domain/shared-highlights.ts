import type { NightHighlight, NightHighlights } from './night-highlights'

export interface SharedHighlight {
  item: NightHighlight
  nights: { date: string; item: NightHighlight }[]
}

const identity = (item: NightHighlight) => `${item.kind}:${item.id}`

/** Share identities, never one night's geometry or availability with another night. */
export function groupNightHighlights(nights: NightHighlights[]): { shared: SharedHighlight[]; nights: NightHighlights[] } {
  if (nights.length < 2 || nights.some(night => night.status !== 'ready')) return { shared: [], nights }
  const byNight = nights.map(night => new Map(night.items.map(item => [identity(item), item])))
  const shared = [...byNight[0]].flatMap(([key, item]) => byNight.every(items => items.has(key))
    ? [{ item, nights: nights.map((night, index) => ({ date: night.nightDate, item: byNight[index].get(key)! })) }]
    : [])
  const sharedKeys = new Set(shared.map(({ item }) => identity(item)))
  return { shared, nights: nights.map(night => ({ ...night, items: night.items.filter(item => !sharedKeys.has(identity(item))) })) }
}
