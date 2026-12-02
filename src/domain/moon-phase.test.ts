import { describe, expect, it } from 'vitest'
import { moonLitPath, moonPhaseAt, phaseName } from './moon-phase'

describe('Moon phase at forecast instants', () => {
  // Independent USNO primary-phase table (UTC):
  // https://aa.usno.navy.mil/calculated/moon/phases?date=2024-04-06&format=p&nump=4
  it.each([
    ['2024-04-08T18:21:00Z', 0, 'New Moon'],
    ['2024-04-15T19:13:00Z', 90, 'First Quarter'],
    ['2024-04-23T23:49:00Z', 180, 'Full Moon'],
    ['2024-05-01T11:27:00Z', 270, 'Last Quarter'],
  ])('matches independent primary phase %s', (date, expectedAngle, name) => {
    const phase = moonPhaseAt(Date.parse(date))!
    const difference = Math.abs(phase.angle - Number(expectedAngle))
    expect(Math.min(difference, 360 - difference)).toBeLessThan(0.1)
    expect(phase.name).toBe(name)
    if (expectedAngle === 0) expect(phase.illumination).toBeLessThan(0.001)
    if (expectedAngle === 180) expect(phase.illumination).toBeGreaterThan(0.999)
    if (expectedAngle === 90 || expectedAngle === 270) expect(phase.illumination).toBeCloseTo(0.5, 2)
  })
  it('distinguishes waxing from waning at similar illumination', () => {
    const waxing = moonPhaseAt(Date.parse('2024-04-15T19:13:00Z'))!
    const waning = moonPhaseAt(Date.parse('2024-05-01T11:27:00Z'))!
    expect(waxing.waxing).toBe(true)
    expect(waning.waxing).toBe(false)
    expect(moonPhaseAt(Date.parse('2024-04-11T00:00:00Z'))?.name).toBe('Waxing Crescent')
    expect(moonPhaseAt(Date.parse('2024-05-05T00:00:00Z'))?.name).toBe('Waning Crescent')
  })
  it('names both sides of new/full boundaries without losing direction', () => {
    expect(phaseName(359.9)).toBe('New Moon')
    expect(phaseName(0.1)).toBe('New Moon')
    expect(phaseName(178)).toBe('Waxing Gibbous')
    expect(phaseName(180)).toBe('Full Moon')
    expect(phaseName(182)).toBe('Waning Gibbous')
  })
  it('reports invalid instants or phase inputs explicitly', () => {
    for (const instant of [NaN, Infinity, 1e20]) expect(moonPhaseAt(instant)).toBeNull()
    for (const angle of [NaN, -1, 360]) expect(phaseName(angle)).toBeNull()
  })
})

describe('Moon phase silhouette', () => {
  it('has empty new disk, straight quarter terminator, and full-disk boundary', () => {
    expect(moonLitPath(0)).toBe('')
    expect(moonLitPath(0.5)).toBe('M 12 3 A 9 9 0 0 1 12 21 L 12 3 Z')
    expect(moonLitPath(1)).toBe('M 12 3 A 9 9 0 0 1 12 21 A 9 9 0 0 1 12 3 Z')
  })
  it('curves the terminator in opposite directions for crescents and gibbous disks', () => {
    expect(moonLitPath(0.25)).toContain('A 4.5 9 0 0 0 12 3')
    expect(moonLitPath(0.75)).toContain('A 4.5 9 0 0 1 12 3')
    expect(moonLitPath(-0.1)).toBeNull()
    expect(moonLitPath(NaN)).toBeNull()
  })
})
