import type { FixedTarget } from './night-highlights'

export interface VesperaSuitability {
  tier: 'preferred' | 'challenging' | 'unknown' | 'unsuitable'
  framing: 'native' | 'mosaic' | 'oversized' | 'unknown'
  scale: 'comfortable' | 'compact' | 'tiny' | 'unknown'
  estimatedMajorPixels: number | null
  /** Planning heuristic combining both-axis footprint and known V brightness, not image quality. */
  imagingValue: number | null
  /** Mean V-band surface-brightness proxy for galaxies only; not a detection prediction. */
  surfaceBrightness: number | null
  reasons: string[]
  cautions: string[]
}

// Vespera II's published 150 x 84 arcmin native and 259.8 x 145.8 mosaic frames.
// Reserve ten percent along each axis for framing. The 5' scale threshold is our heuristic.
export const VESPERA_NATIVE = [135, 75.6] as const
export const VESPERA_MOSAIC = [233.82, 131.22] as const
export const VESPERA_PIXEL_SCALE = 2.39

export function assessVesperaTarget(target: FixedTarget): VesperaSuitability {
  const dimensions = target.angularSizeArcmin
  const valid = Array.isArray(dimensions) && dimensions.length === 2 && dimensions.every(value => Number.isFinite(value) && value > 0)
  const major = valid ? Math.max(...dimensions!) : null, minor = valid ? Math.min(...dimensions!) : null
  const magnitude = target.magnitude != null && Number.isFinite(target.magnitude) ? target.magnitude : null
  const framing = major === null || minor === null ? 'unknown'
    : major <= VESPERA_NATIVE[0] && minor <= VESPERA_NATIVE[1] ? 'native'
      : major <= VESPERA_MOSAIC[0] && minor <= VESPERA_MOSAIC[1] ? 'mosaic' : 'oversized'
  const scale = major === null ? 'unknown' : major < 2 ? 'tiny' : major < 5 ? 'compact' : 'comfortable'
  const estimatedMajorPixels = major === null ? null : Math.round(major * 60 / VESPERA_PIXEL_SCALE)
  const footprint = major === null || minor === null ? null : Math.min(60, Math.sqrt(major * minor))
  const imagingValue = footprint === null || magnitude === null ? null : footprint + 2 * Math.max(0, 12 - magnitude)
  const surfaceBrightness = target.kind === 'galaxy' && magnitude !== null && major !== null && minor !== null
    ? magnitude + 2.5 * Math.log10(Math.PI * major * minor * 3600 / 4) : null
  const challenging = scale === 'compact' || scale === 'tiny' || (surfaceBrightness !== null && surfaceBrightness > 23)
  const tier = framing === 'oversized' ? 'unsuitable' : framing === 'unknown' || magnitude === null ? 'unknown' : challenging ? 'challenging' : 'preferred'
  const reasons: string[] = [], cautions: string[] = []
  if (framing === 'native') reasons.push('Native Frame Candidate')
  else if (framing === 'mosaic') reasons.push('Mosaic Framing Needed')
  else if (framing === 'oversized') cautions.push('Larger Than the Reserved Mosaic Frame')
  else cautions.push('Size Unknown · Check Framing')
  if (estimatedMajorPixels !== null && framing !== 'oversized') reasons.push(`About ${estimatedMajorPixels.toLocaleString('en-US')} Pixels Across`)
  if (scale === 'tiny' || scale === 'compact') cautions.push(scale === 'tiny' ? 'Tiny Target' : 'Compact Target')
  if (surfaceBrightness !== null && surfaceBrightness > 23) cautions.push('Low Surface Brightness')
  if (magnitude === null) cautions.push('Visual Brightness Unknown')
  return { tier, framing, scale, estimatedMajorPixels, imagingValue, surfaceBrightness, reasons, cautions }
}
