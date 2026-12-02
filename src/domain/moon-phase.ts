import { Body, Illumination, MoonPhase } from 'astronomy-engine'

export type MoonPhaseName = 'New Moon' | 'Waxing Crescent' | 'First Quarter' | 'Waxing Gibbous'
  | 'Full Moon' | 'Waning Gibbous' | 'Last Quarter' | 'Waning Crescent'
export interface MoonPhaseDetails {
  angle: number
  illumination: number
  waxing: boolean
  name: MoonPhaseName
}

/** Names use a one-degree tolerance around principal phases; the shape stays continuous. */
export function phaseName(angle: number): MoonPhaseName | null {
  if (!Number.isFinite(angle) || angle < 0 || angle >= 360) return null
  if (angle <= 1 || angle >= 359) return 'New Moon'
  if (Math.abs(angle - 90) <= 1) return 'First Quarter'
  if (Math.abs(angle - 180) <= 1) return 'Full Moon'
  if (Math.abs(angle - 270) <= 1) return 'Last Quarter'
  return angle < 90 ? 'Waxing Crescent' : angle < 180 ? 'Waxing Gibbous'
    : angle < 270 ? 'Waning Gibbous' : 'Waning Crescent'
}

/** Geocentric phase at an absolute instant; no observer altitude/orientation is implied. */
export function moonPhaseAt(instant: number): MoonPhaseDetails | null {
  if (!Number.isFinite(instant) || !Number.isFinite(new Date(instant).getTime())) return null
  try {
    const date = new Date(instant), angle = MoonPhase(date)
    const illumination = Illumination(Body.Moon, date).phase_fraction
    const name = phaseName(angle)
    if (!name || !Number.isFinite(illumination) || illumination < 0 || illumination > 1) return null
    return { angle, illumination, waxing: angle < 180, name }
  } catch { return null }
}

/** Right-lit unit disk in a 24px viewBox; mirror horizontally for waning.
 * At each height, the terminator x is (1 - 2f) times the circular limb x.
 * Consequently the lit projected area is exactly fraction f of the disk.
 */
export function moonLitPath(illumination: number): string | null {
  if (!Number.isFinite(illumination) || illumination < 0 || illumination > 1) return null
  if (illumination === 0) return ''
  const terminator = (1 - 2 * illumination) * 9
  return `M 12 3 A 9 9 0 0 1 12 21 ${Math.abs(terminator) < 1e-9
    ? 'L 12 3' : `A ${Math.abs(terminator)} 9 0 0 ${terminator > 0 ? 0 : 1} 12 3`} Z`
}
