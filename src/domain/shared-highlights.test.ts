import { describe, expect, it } from 'vitest'
import type { DeepSkyHighlight, MeteorHighlight, NightHighlights, PlanetPairHighlight } from './night-highlights'
import { groupNightHighlights } from './shared-highlights'

const start = Date.parse('2026-12-06T02:00:00Z')
const source = { label: 'NASA Object Guide', url: 'https://science.nasa.gov/' }
const target = (id: string): DeepSkyHighlight => ({ id, kind: 'deep-sky', title: 'A Shared Name', summary: 'An imaging target.',
  targetKind: 'nebula', windows: [{ start, end: start + 3600000 }], bestTime: start, maxAltitudeDegrees: 45, sources: [source] })
const night = (date: string, items = [target('m42')]): NightHighlights => ({ nightDate: date, status: 'ready', items, warnings: [], meteorCoverage: 'covered' })
function freeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child)
    Object.freeze(value)
  }
  return value
}

describe('shared highlight grouping', () => {
  it('intersects identities across every displayed night, not only adjacent or mostly matching nights', () => {
    const input = Array.from({ length: 7 }, (_, index) => night(`2026-12-${String(index + 5).padStart(2, '0')}`, [
      target('every-night'), ...(index < 6 ? [target('six-nights')] : []), target(`unique-${index}`),
    ]))
    const result = groupNightHighlights(input)
    expect(result.shared.map(entry => entry.item.id)).toEqual(['every-night'])
    expect(result.shared[0].nights.map(entry => entry.date)).toEqual(input.map(entry => entry.nightDate))
    expect(result.nights.map(entry => entry.items.map(item => item.id))).toEqual(input.map(entry => entry.items.slice(1).map(item => item.id)))
  })

  it('requires at least two nights', () => {
    expect(groupNightHighlights([])).toEqual({ shared: [], nights: [] })
    const input = [night('2026-12-05')]
    expect(groupNightHighlights(input)).toEqual({ shared: [], nights: input })
  })

  it.each(['no-darkness', 'unavailable'] as const)('does not infer all-night sharing through a %s night', status => {
    const input = [night('2026-12-05'), { ...night('2026-12-06'), status }, night('2026-12-07')]
    // Even retained stale items must not make an unavailable night count as a positive match.
    expect(groupNightHighlights(input)).toEqual({ shared: [], nights: input })
  })

  it('keeps an empty or missing-item night in the intersection', () => {
    for (const middle of [night('2026-12-06', []), night('2026-12-06', [target('different')])]) {
      const input = [night('2026-12-05'), middle, night('2026-12-07')]
      expect(groupNightHighlights(input)).toEqual({ shared: [], nights: input })
    }
  })

  it('uses kind and identity rather than display names', () => {
    const names = [night('2026-12-05', [target('m42')]), night('2026-12-06', [target('m43')])]
    expect(groupNightHighlights(names).shared).toEqual([])
    const pair: PlanetPairHighlight = { ...target('m42'), kind: 'planet-pair', bodies: ['Moon', 'Jupiter'], separationDegrees: 2, altitudesDegrees: [30, 35] }
    expect(groupNightHighlights([names[0], { ...night('2026-12-06'), items: [pair] }]).shared).toEqual([])
    const renamed = { ...target('m42'), title: 'Another Supported Name' }
    expect(groupNightHighlights([names[0], night('2026-12-06', [renamed])]).shared).toHaveLength(1)
  })

  it('retains each night geometry and status, residual warnings and coverage, without mutating inputs', () => {
    const meteor: MeteorHighlight = { ...target('gem'), kind: 'meteor-shower', activity: { start, end: start + 30 * 86400000 },
      peakPrecision: 'unknown', peakStatus: 'unknown', visibility: 'usable' }
    const second: MeteorHighlight = { ...meteor, windows: [], bestTime: null, maxAltitudeDegrees: null, visibility: 'below-threshold', peakStatus: 'outside-darkness' }
    const third: MeteorHighlight = { ...meteor, windows: [{ start: start + 2 * 86400000, end: start + 2 * 86400000 + 7200000 }],
      bestTime: start + 2 * 86400000, maxAltitudeDegrees: 65, peakStatus: 'during-darkness' }
    const input = freeze([
      { ...night('2026-12-05'), items: [meteor, target('unique-first')], warnings: ['Position unavailable for another target.'] },
      { ...night('2026-12-06'), items: [second], meteorCoverage: 'partial' as const },
      { ...night('2026-12-07'), items: [third], meteorCoverage: 'unavailable' as const },
    ])
    const before = JSON.stringify(input)
    const result = groupNightHighlights(input)
    expect(JSON.stringify(input)).toBe(before)
    expect(result.shared).toHaveLength(1)
    expect(result.shared[0].nights.map(entry => entry.item)).toEqual([meteor, second, third])
    for (const [index, entry] of result.nights.entries()) {
      expect(entry.warnings).toEqual(input[index].warnings)
      expect(entry.meteorCoverage).toBe(input[index].meteorCoverage)
      expect(entry.status).toBe(input[index].status)
      expect(entry.nightDate).toBe(input[index].nightDate)
    }
    expect(result.nights[0].items).toEqual([target('unique-first')])
    expect(result.nights[1].items).toEqual([])
    expect(result.nights[2].items).toEqual([])
  })
})
