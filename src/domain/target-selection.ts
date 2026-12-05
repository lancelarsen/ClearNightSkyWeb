import { SiderealTime } from 'astronomy-engine'
import type { FixedTarget } from './night-highlights'
import type { Location, TimeInterval } from './types'
import { assessVesperaTarget, type VesperaSuitability } from './vespera-suitability'

export interface HighlightConditions {
  green: TimeInterval[]
  moonless: TimeInterval[]
}

export interface DeepSkySelection {
  window: TimeInterval
  weather: 'clear' | 'uncertain'
  durationMinutes: number
  moonlessMinutes: number
  reasons: string[]
}

const MINUTE = 60_000
const durationLabel = (minutes: number) => {
  const total = Math.floor(minutes), hours = Math.floor(total / 60), remainder = total % 60
  return hours ? `${hours}h${remainder ? ` ${remainder}m` : ''}` : `${remainder}m`
}
function merge(spans: readonly TimeInterval[]): TimeInterval[] {
  const result: TimeInterval[] = []
  for (const span of [...spans].filter(span => Number.isFinite(span.start) && Number.isFinite(span.end) && span.end > span.start).sort((a, b) => a.start - b.start)) {
    const last = result.at(-1)
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end)
    else result.push({ ...span })
  }
  return result
}
function intersection(a: readonly TimeInterval[], b: readonly TimeInterval[]) {
  return merge(a.flatMap(left => b.flatMap(right => {
    const start = Math.max(left.start, right.start), end = Math.min(left.end, right.end)
    return end > start ? [{ start, end }] : []
  })))
}
const overlapMinutes = (windows: TimeInterval[], spans: TimeInterval[]) => intersection(windows, spans).reduce((sum, span) => sum + (span.end - span.start) / MINUTE, 0)

/** A session must be continuous; cloudy gaps are never added together. */
export function selectObservingSession(windows: TimeInterval[], conditions?: HighlightConditions): DeepSkySelection | null {
  const astronomical = merge(windows).filter(span => span.end - span.start >= 30 * MINUTE)
  if (!astronomical.length) return null
  const green = intersection(astronomical, conditions?.green ?? []).filter(span => span.end - span.start >= 30 * MINUTE)
  const weather = green.length ? 'clear' : 'uncertain'
  const available = green.length ? green : astronomical
  const moonless = (span: TimeInterval) => overlapMinutes([span], conditions?.moonless ?? [])
  available.sort((a, b) => (b.end - b.start) - (a.end - a.start) || moonless(b) - moonless(a) || a.start - b.start)
  const window = { ...available[0] }, durationMinutes = (window.end - window.start) / MINUTE, moonlessMinutes = moonless(window)
  const duration = durationLabel(durationMinutes)
  const reasons = [weather === 'clear' ? `${duration} Continuous Clear Sky` : 'Clear Forecast Unconfirmed']
  if (moonlessMinutes >= durationMinutes - 0.01) reasons.push('Moon Below Horizon Throughout')
  else if (moonlessMinutes >= 30) reasons.push(`${durationLabel(moonlessMinutes)} With Moon Below Horizon`)
  return { window, weather, durationMinutes, moonlessMinutes, reasons }
}

interface RankedTarget { suitability: VesperaSuitability; selection: DeepSkySelection; altitude: number; id: string }
/** Lexicographic ranking prevents a tiny target buying its way past a good imaging candidate. */
export function compareImagingCandidates(a: RankedTarget, b: RankedTarget): number {
  const tier = { preferred: 0, challenging: 1, unknown: 2, unsuitable: 3 }
  const framing = { native: 0, mosaic: 1, unknown: 2, oversized: 3 }
  const scale = { comfortable: 0, compact: 1, unknown: 2, tiny: 3 }
  return Number(b.selection.weather === 'clear') - Number(a.selection.weather === 'clear')
    || tier[a.suitability.tier] - tier[b.suitability.tier]
    || framing[a.suitability.framing] - framing[b.suitability.framing]
    || scale[a.suitability.scale] - scale[b.suitability.scale]
    || (b.suitability.imagingValue ?? 0) - (a.suitability.imagingValue ?? 0)
    || b.selection.durationMinutes - a.selection.durationMinutes
    || b.selection.moonlessMinutes - a.selection.moonlessMinutes
    || b.altitude - a.altitude || a.id.localeCompare(b.id)
}

/** A planning heuristic, not a visibility probability. Unknown conditions add no bonus. */
export function viewingScore(windows: TimeInterval[], conditions?: HighlightConditions): number {
  if (!conditions) return 0
  const session = selectObservingSession(windows, conditions)
  return session ? (session.weather === 'clear' ? session.durationMinutes * 4 : 0) + session.moonlessMinutes * 0.25 : 0
}

/** Cheap, deliberately approximate screening; exact J2000 precession/windows follow for at most 48 targets. */
export function shortlistTargets(targets: FixedTarget[], location: Pick<Location, 'latitude' | 'longitude'>,
  dark: TimeInterval[], conditions?: HighlightConditions): FixedTarget[] {
  const radians = Math.PI / 180, lat = location.latitude * radians
  const samples = dark.flatMap(span => {
    const times: number[] = []
    for (let time = span.start; time <= span.end; time += 30 * 60_000) times.push(time)
    times.push(span.end)
    return times.map(time => ({ time, sidereal: SiderealTime(new Date(time)), end: span.end }))
  })
  return targets.filter(target => Number.isFinite(target.raHours) && target.raHours >= 0 && target.raHours < 24
    && Number.isFinite(target.decDegrees) && Math.abs(target.decDegrees) <= 90
    && 90 - Math.abs(location.latitude - target.decDegrees) >= 28
    && (target.magnitude == null || (Number.isFinite(target.magnitude) && target.magnitude <= 12)))
    .map(target => {
      const dec = target.decDegrees * radians
      const suitability = assessVesperaTarget(target)
      let maxAltitude = -90
      const approximateWindows: TimeInterval[] = []
      for (const sample of samples) {
        const hourAngle = (sample.sidereal * 15 + location.longitude - target.raHours * 15) * radians
        const altitude = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hourAngle)) / radians
        maxAltitude = Math.max(maxAltitude, altitude)
        if (altitude >= 28) approximateWindows.push({ start: sample.time, end: Math.min(sample.time + 30 * MINUTE, sample.end) })
      }
      const selection = selectObservingSession(approximateWindows, conditions)
      return { target, maxAltitude, suitability, selection }
    }).filter((item): item is typeof item & { selection: DeepSkySelection } => item.maxAltitude >= 28 && item.suitability.tier !== 'unsuitable' && item.selection !== null)
    .sort((a, b) => compareImagingCandidates({ ...a, altitude: a.maxAltitude, id: a.target.id }, { ...b, altitude: b.maxAltitude, id: b.target.id }))
    .slice(0, 48).map(item => item.target)
}
