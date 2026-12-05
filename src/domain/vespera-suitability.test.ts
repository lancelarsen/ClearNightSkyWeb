import { describe, expect, it } from 'vitest'
import type { FixedTarget } from './night-highlights'
import { assessVesperaTarget, VESPERA_MOSAIC, VESPERA_NATIVE } from './vespera-suitability'

const target = (overrides: Partial<FixedTarget> = {}): FixedTarget => ({ id: 'test', name: 'Test', kind: 'nebula',
  raHours: 5, decDegrees: 20, magnitude: 8, angularSizeArcmin: [10, 5], sources: [], ...overrides })

describe('Vespera II imaging suitability', () => {
  it('checks both reserved frame dimensions, accepts rotated axes, and preserves native/mosaic boundaries', () => {
    expect(assessVesperaTarget(target({ angularSizeArcmin: [...VESPERA_NATIVE] })).framing).toBe('native')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [75.6, 135] })).framing).toBe('native')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [135, 75.61] })).framing).toBe('mosaic')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [...VESPERA_MOSAIC] })).framing).toBe('mosaic')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [233.83, 100] })).tier).toBe('unsuitable')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [200, 131.23] })).tier).toBe('unsuitable')
  })
  it('marks compact and tiny targets as challenging at documented scale boundaries', () => {
    expect(assessVesperaTarget(target({ angularSizeArcmin: [5, 3] }))).toMatchObject({ tier: 'preferred', scale: 'comfortable', estimatedMajorPixels: 126 })
    expect(assessVesperaTarget(target({ angularSizeArcmin: [4.99, 3] }))).toMatchObject({ tier: 'challenging', scale: 'compact' })
    expect(assessVesperaTarget(target({ angularSizeArcmin: [2, 1] })).scale).toBe('compact')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [1.99, 1] }))).toMatchObject({ tier: 'challenging', scale: 'tiny', estimatedMajorPixels: 50 })
  })
  it('does not invent fit, sampling, or brightness when metadata is missing or malformed', () => {
    const unknown = assessVesperaTarget(target({ magnitude: null, angularSizeArcmin: undefined }))
    expect(unknown).toMatchObject({ tier: 'unknown', framing: 'unknown', scale: 'unknown', estimatedMajorPixels: null, imagingValue: null, surfaceBrightness: null })
    expect(unknown.cautions.join(' ')).toContain('Size Unknown')
    expect(unknown.cautions.join(' ')).toContain('Brightness Unknown')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [10, NaN] })).framing).toBe('unknown')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [10, 0] })).framing).toBe('unknown')
    expect(assessVesperaTarget(target({ angularSizeArcmin: [10] as unknown as [number, number] }))).toMatchObject({ framing: 'unknown', estimatedMajorPixels: null })
    expect(assessVesperaTarget(target({ angularSizeArcmin: [] as unknown as [number, number] }))).toMatchObject({ framing: 'unknown', estimatedMajorPixels: null })
  })
  it('uses both dimensions and known brightness for image footprint rather than major-axis length alone', () => {
    const wide = assessVesperaTarget(target({ angularSizeArcmin: [90, 60], magnitude: 4 }))
    const skinny = assessVesperaTarget(target({ angularSizeArcmin: [8.3, 1.68], magnitude: 11.5 }))
    expect(wide.imagingValue).toBe(76)
    expect(skinny.imagingValue).toBeCloseTo(Math.sqrt(8.3 * 1.68) + 1)
    expect(assessVesperaTarget(target({ magnitude: null })).imagingValue).toBeNull()
  })
  it('applies the diffuse-surface-brightness proxy only to galaxies', () => {
    const diffuse = target({ kind: 'galaxy', magnitude: 11, angularSizeArcmin: [100, 60] })
    expect(assessVesperaTarget(diffuse).surfaceBrightness).toBeGreaterThan(23)
    expect(assessVesperaTarget(diffuse).tier).toBe('challenging')
    expect(assessVesperaTarget({ ...diffuse, kind: 'cluster' })).toMatchObject({ tier: 'preferred', surfaceBrightness: null })
    expect(assessVesperaTarget({ ...diffuse, kind: 'nebula' })).toMatchObject({ tier: 'preferred', surfaceBrightness: null })
    const size: [number, number] = [10, 5], area = Math.PI * size[0] * size[1] * 3600 / 4
    const boundary = target({ kind: 'galaxy', angularSizeArcmin: size, magnitude: 23 - 2.5 * Math.log10(area) })
    expect(assessVesperaTarget(boundary).tier).toBe('preferred')
    expect(assessVesperaTarget({ ...boundary, magnitude: boundary.magnitude! + 0.01 }).tier).toBe('challenging')
  })
})
