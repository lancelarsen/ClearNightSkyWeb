import { SiderealTime } from 'astronomy-engine'
import type { FixedTarget } from './night-highlights'
import type { Location, TimeInterval } from './types'

export interface HighlightConditions {
  green: TimeInterval[]
  moonless: TimeInterval[]
}

const overlapMinutes = (windows: TimeInterval[], spans: TimeInterval[]) => windows.reduce((sum, window) =>
  sum + spans.reduce((total, span) => total + Math.max(0, Math.min(window.end, span.end) - Math.max(window.start, span.start)) / 60_000, 0), 0)

/** A planning heuristic, not a visibility probability. Unknown conditions add no bonus. */
export function viewingScore(windows: TimeInterval[], conditions?: HighlightConditions): number {
  if (!conditions) return 0
  // An hour of known clear sky outweighs altitude differences; moonless time is a smaller preference.
  return overlapMinutes(windows, conditions.green) * 4 + overlapMinutes(windows, conditions.moonless) * 0.25
}

/** Cheap, deliberately approximate screening; exact J2000 precession/windows follow for at most 48 targets. */
export function shortlistTargets(targets: FixedTarget[], location: Pick<Location, 'latitude' | 'longitude'>,
  dark: TimeInterval[], conditions?: HighlightConditions): FixedTarget[] {
  const radians = Math.PI / 180, lat = location.latitude * radians
  const samples = dark.flatMap(span => {
    const times: number[] = []
    for (let time = span.start; time <= span.end; time += 30 * 60_000) times.push(time)
    times.push(span.end)
    return times.map(time => ({ time, sidereal: SiderealTime(new Date(time)) }))
  })
  return targets.filter(target => Number.isFinite(target.raHours) && target.raHours >= 0 && target.raHours < 24
    && Number.isFinite(target.decDegrees) && Math.abs(target.decDegrees) <= 90
    && 90 - Math.abs(location.latitude - target.decDegrees) >= 28
    && (target.magnitude == null || (Number.isFinite(target.magnitude) && target.magnitude <= 12)))
    .map(target => {
      const dec = target.decDegrees * radians
      let maxAltitude = -90, green = 0, moonless = 0
      for (const sample of samples) {
        const hourAngle = (sample.sidereal * 15 + location.longitude - target.raHours * 15) * radians
        const altitude = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hourAngle)) / radians
        maxAltitude = Math.max(maxAltitude, altitude)
        if (altitude >= 30) {
          if (conditions?.green.some(span => sample.time >= span.start && sample.time < span.end)) green++
          if (conditions?.moonless.some(span => sample.time >= span.start && sample.time < span.end)) moonless++
        }
      }
      const size = target.angularSizeArcmin?.[0]
      const framing = size != null && size >= 2 && size <= 150 ? 5 : 0
      return { target, maxAltitude, score: maxAltitude + (12 - (target.magnitude ?? 12)) * 2 + framing + green * 120 + moonless * 7.5 }
    }).filter(item => item.maxAltitude >= 28)
    .sort((a, b) => b.score - a.score || a.target.id.localeCompare(b.target.id)).slice(0, 48).map(item => item.target)
}
