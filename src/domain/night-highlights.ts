import { AngleBetween, AstroTime, Body, Equator, EquatorFromVector, Horizon, Observer, RotateVector, Rotation_EQJ_EQD, Vector } from 'astronomy-engine'
import { compareImagingCandidates, selectObservingSession, shortlistTargets, type DeepSkySelection, type HighlightConditions } from './target-selection'
import { assessVesperaTarget, type VesperaSuitability } from './vespera-suitability'
import type { Location, Night, TimeInterval } from './types'
import { MINUTE } from './time'

export interface SourceLink { label: string; url: string }
/** Fixed targets use J2000 coordinates; RA is in hours, declination in degrees. */
export interface FixedTarget {
  id: string
  name: string
  raHours: number
  decDegrees: number
  kind: 'galaxy' | 'nebula' | 'cluster'
  /** Visual (V-band) magnitude; absent values remain unknown. */
  magnitude?: number | null
  angularSizeArcmin?: [number, number]
  equipmentNote?: string
  description?: string
  sources: SourceLink[]
}
export interface MeteorShower {
  id: string
  name: string
  active: TimeInterval
  peak?: TimeInterval
  peakPrecision: 'hour' | 'day' | 'range' | 'date-range' | 'unknown'
  radiant?: { raHours: number; decDegrees: number; epoch: 'J2000' }
  sources: SourceLink[]
}
export interface SkyCatalog {
  version: string
  meteorCoverage: TimeInterval
  meteorCoverageIntervals?: TimeInterval[]
  meteors: MeteorShower[]
  deepSky: FixedTarget[]
}
interface HighlightBase {
  id: string
  title: string
  summary: string
  windows: TimeInterval[]
  bestTime: number | null
  /** Approximate sampled maximum, not a guaranteed observed altitude. */
  maxAltitudeDegrees: number | null
  sources: SourceLink[]
}
export interface MeteorHighlight extends HighlightBase {
  kind: 'meteor-shower'
  activity: TimeInterval
  peak?: TimeInterval
  peakPrecision: MeteorShower['peakPrecision']
  peakStatus: 'during-darkness' | 'outside-darkness' | 'unknown'
  visibility: 'usable' | 'below-threshold' | 'unavailable'
}
export interface DeepSkyHighlight extends HighlightBase {
  kind: 'deep-sky'
  targetKind: FixedTarget['kind']
  angularSizeArcmin?: [number, number]
  equipmentNote?: string
  suitability?: VesperaSuitability
  selection?: DeepSkySelection
}
export interface PlanetPairHighlight extends HighlightBase {
  kind: 'planet-pair'
  bodies: [string, string]
  separationDegrees: number
  /** Both geometric altitudes at bestTime, in the same order as bodies. */
  altitudesDegrees: [number, number]
}
export type NightHighlight = MeteorHighlight | DeepSkyHighlight | PlanetPairHighlight
export interface NightHighlights {
  nightDate: string
  status: 'ready' | 'no-darkness' | 'unavailable'
  items: NightHighlight[]
  meteorCoverage: 'covered' | 'partial' | 'unavailable'
  warnings: string[]
}

const STEP = 5 * MINUTE
const MIN_WINDOW = 30 * MINUTE
const planets = [Body.Moon, Body.Mercury, Body.Venus, Body.Mars, Body.Jupiter, Body.Saturn]
const planetSource = (body: Body): SourceLink => ({ label: `NASA ${body}`, url: `https://science.nasa.gov/${body.toLowerCase()}/` })
const validInterval = (interval: TimeInterval) => Number.isFinite(interval.start) && Number.isFinite(interval.end) && interval.end > interval.start
const overlap = (a: TimeInterval, b: TimeInterval): TimeInterval | null => {
  const start = Math.max(a.start, b.start), end = Math.min(a.end, b.end)
  return end > start ? { start, end } : null
}
export function safeHighlightSources(sources: readonly SourceLink[]): SourceLink[] {
  return sources.filter(source => {
    try { const url = new URL(source.url); return !!source.label.trim() && url.protocol === 'https:' && !url.username && !url.password } catch { return false }
  }).map(source => ({ ...source }))
}

/** Precess J2000 directions without mutating Astronomy Engine's global star slots. */
export function fixedTargetAltitude(location: Pick<Location, 'latitude' | 'longitude'>, instant: number, raHours: number, decDegrees: number): number {
  if (!Number.isFinite(raHours) || raHours < 0 || raHours >= 24 || !Number.isFinite(decDegrees) || Math.abs(decDegrees) > 90) throw new RangeError('Invalid catalog coordinates.')
  const ra = raHours * Math.PI / 12, dec = decDegrees * Math.PI / 180
  const vector = new Vector(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec), new AstroTime(new Date(instant)))
  const equatorial = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(new Date(instant)), vector))
  return Horizon(new Date(instant), new Observer(location.latitude, location.longitude, 0), equatorial.ra, equatorial.dec).altitude
}

interface Sample { time: number; margin: number; altitude: number; separation?: number }
/** Sample every 2.5 minutes and refine threshold crossings to within 30 seconds. */
function scan(bounds: readonly TimeInterval[], sample: (instant: number) => Omit<Sample, 'time'>): { windows: TimeInterval[]; samples: Sample[] } {
  const windows: TimeInterval[] = [], samples: Sample[] = []
  const at = (time: number): Sample => {
    const result = { time, ...sample(time) }
    if (!Number.isFinite(result.margin) || !Number.isFinite(result.altitude)) throw new Error('Unavailable position.')
    samples.push(result)
    return result
  }
  const boundary = (left: Sample, right: Sample) => {
    while (right.time - left.time > 30_000) {
      const middle = at(Math.round((left.time + right.time) / 2))
      if ((middle.margin >= 0) === (left.margin >= 0)) left = middle
      else right = middle
    }
    // Keep returned windows on the qualifying side of the crossing.
    return left.margin >= 0 ? left.time : right.time
  }
  for (const interval of bounds) {
    let previous = at(interval.start), start: number | null = previous.margin >= 0 ? interval.start : null
    for (let cursor = interval.start; cursor < interval.end;) {
      cursor = Math.min(cursor + STEP / 2, interval.end)
      const current = at(cursor)
      if (previous.margin < 0 && current.margin >= 0) start = boundary(previous, current)
      if (previous.margin >= 0 && current.margin < 0 && start !== null) {
        const end = boundary(previous, current)
        if (end > start) windows.push({ start, end })
        start = null
      }
      previous = current
    }
    if (start !== null && interval.end > start) windows.push({ start, end: interval.end })
  }
  return { windows, samples }
}
const inside = (time: number, windows: readonly TimeInterval[]) => windows.some(window => time >= window.start && time <= window.end)
const usefulWindows = (windows: TimeInterval[]) => windows.filter(window => window.end - window.start >= MIN_WINDOW)

/** Full-night astronomical highlights; intentionally independent of weather and current time. */
export function buildNightHighlights(
  location: Pick<Location, 'latitude' | 'longitude'>,
  night: Pick<Night, 'date' | 'darkness' | 'darkIntervals' | 'astronomicalDarkIntervals'>,
  catalog: SkyCatalog,
  conditions?: HighlightConditions,
): NightHighlights {
  const result: NightHighlights = { nightDate: night.date, status: 'ready', items: [], meteorCoverage: 'unavailable', warnings: [] }
  const dark = (night.astronomicalDarkIntervals ?? night.darkIntervals).filter(validInterval)
  if (night.darkness === 'unavailable' || !Number.isFinite(location.latitude) || Math.abs(location.latitude) > 90
    || !Number.isFinite(location.longitude) || Math.abs(location.longitude) > 180) return { ...result, status: 'unavailable' }
  if (!dark.length) return { ...result, status: night.darkness === 'none' ? 'no-darkness' : 'unavailable' }
  const coverage: TimeInterval[] = []
  for (const span of (catalog.meteorCoverageIntervals ?? [catalog.meteorCoverage]).filter(validInterval).sort((a, b) => a.start - b.start)) {
    const last = coverage.at(-1)
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end)
    else coverage.push({ ...span })
  }
  if (coverage.length) {
    result.meteorCoverage = dark.every(interval => coverage.some(span => interval.start >= span.start && interval.end <= span.end)) ? 'covered'
      : dark.some(interval => coverage.some(span => overlap(interval, span))) ? 'partial' : 'unavailable'
  }
  for (const shower of catalog.meteors) {
    if (!validInterval(shower.active) || !coverage.length) continue
    const bounds = dark.flatMap(interval => { const clipped = overlap(interval, shower.active); return clipped ? [clipped] : [] })
      .flatMap(interval => coverage.flatMap(span => { const clipped = overlap(interval, span); return clipped ? [clipped] : [] }))
    if (!bounds.length) continue
    const sources = safeHighlightSources(shower.sources)
    if (!sources.length) { result.warnings.push(`Source unavailable for ${shower.name}.`); continue }
    const peak = shower.peak && Number.isFinite(shower.peak.start) && Number.isFinite(shower.peak.end) && shower.peak.end >= shower.peak.start
      && coverage.some(span => shower.peak!.start >= span.start && shower.peak!.start < span.end
        && shower.peak!.end <= span.end) ? shower.peak : undefined
    const item: MeteorHighlight = { id: `meteor-${shower.id}`, kind: 'meteor-shower', title: shower.name,
      summary: 'Active meteor shower.', sources,
      activity: { ...shower.active }, peak: peak && { ...peak }, peakPrecision: shower.peakPrecision,
      peakStatus: peak ? dark.some(interval => peak.start === peak.end
        ? peak.start >= interval.start && peak.start < interval.end : overlap(interval, peak)) ? 'during-darkness' : 'outside-darkness' : 'unknown',
      visibility: 'unavailable', windows: [], bestTime: null, maxAltitudeDegrees: null }
    try {
      const radiant = shower.radiant
      if (!radiant) { result.items.push(item); continue }
      if (radiant.epoch !== 'J2000') throw new Error('Unsupported radiant epoch.')
      const scanned = scan(bounds, instant => {
        const altitude = fixedTargetAltitude(location, instant, radiant.raHours, radiant.decDegrees)
        return { margin: altitude - 20, altitude }
      })
      item.windows = usefulWindows(scanned.windows)
      item.visibility = item.windows.length ? 'usable' : 'below-threshold'
      const best = scanned.samples.filter(sample => inside(sample.time, item.windows)).sort((a, b) => b.altitude - a.altitude)[0]
      if (best) { item.bestTime = best.time; item.maxAltitudeDegrees = best.altitude }
      item.summary = item.peakStatus === 'during-darkness' ? 'Predicted peak overlaps this dark night.' : 'Active meteor shower.'
    } catch { result.warnings.push(`Radiant calculation unavailable for ${shower.name}.`) }
    result.items.push(item)
  }
  const deepSky: DeepSkyHighlight[] = []
  for (const target of catalog.deepSky) {
    if (!Number.isFinite(target.raHours) || target.raHours < 0 || target.raHours >= 24 || !Number.isFinite(target.decDegrees) || Math.abs(target.decDegrees) > 90) {
      result.warnings.push(`Position unavailable for ${target.name}.`)
    }
  }
  const candidates = shortlistTargets(catalog.deepSky, location, dark, conditions)
  for (const target of candidates) {
    const sources = safeHighlightSources(target.sources)
    if (!sources.length) { result.warnings.push(`Source unavailable for ${target.name}.`); continue }
    try {
      const scanned = scan(dark, instant => {
        const altitude = fixedTargetAltitude(location, instant, target.raHours, target.decDegrees)
        return { margin: altitude - 30, altitude }
      })
      const windows = usefulWindows(scanned.windows)
      const selection = selectObservingSession(windows, conditions)
      if (!selection) continue
      const suitability = assessVesperaTarget(target)
      const best = scanned.samples.filter(sample => sample.time >= selection.window.start && sample.time < selection.window.end).sort((a, b) => b.altitude - a.altitude)[0]
      if (!best) continue
      deepSky.push({ id: `deep-sky-${target.id}`, kind: 'deep-sky', title: target.name, targetKind: target.kind,
        summary: target.description ?? 'Deep-sky imaging candidate.',
        sources, windows, bestTime: best.time, maxAltitudeDegrees: best.altitude, suitability, selection,
        angularSizeArcmin: target.angularSizeArcmin && [...target.angularSizeArcmin], equipmentNote: target.equipmentNote })
    } catch { result.warnings.push(`Position unavailable for ${target.name}.`) }
  }
  const site = new Observer(location.latitude, location.longitude, 0)
  const cache = new Map<string, { altitude: number; vector: Vector }>()
  const planetAt = (body: Body, instant: number) => {
    const key = `${body}:${instant}`, saved = cache.get(key)
    if (saved) return saved
    const date = new Date(instant), equator = Equator(body, date, site, true, true)
    const value = { altitude: Horizon(date, site, equator.ra, equator.dec).altitude, vector: equator.vec }
    cache.set(key, value)
    return value
  }
  const pairs: PlanetPairHighlight[] = []
  for (let first = 0; first < planets.length; first++) for (let second = first + 1; second < planets.length; second++) {
    const a = planets[first], b = planets[second]
    try {
      const scanned = scan(dark, instant => {
        const p = planetAt(a, instant), q = planetAt(b, instant), separation = AngleBetween(p.vector, q.vector)
        const altitude = Math.min(p.altitude, q.altitude)
        return { margin: Math.min(altitude - 10, 5 - separation), altitude, separation }
      })
      const best = scanned.samples.filter(sample => inside(sample.time, scanned.windows)).sort((x, y) => x.separation! - y.separation!)[0]
      if (!best) continue
      pairs.push({ id: `pair-${a}-${b}`, kind: 'planet-pair', title: `${a} and ${b}`, bodies: [a, b],
        summary: 'A close pairing in the sky.',
        sources: safeHighlightSources([planetSource(a), planetSource(b)]), windows: scanned.windows, bestTime: best.time,
        maxAltitudeDegrees: Math.max(...scanned.samples.filter(sample => inside(sample.time, scanned.windows)).map(sample => sample.altitude)),
        separationDegrees: best.separation!, altitudesDegrees: [planetAt(a, best.time).altitude, planetAt(b, best.time).altitude] })
    } catch { result.warnings.push(`Pair calculation unavailable for ${a} and ${b}.`) }
  }
  pairs.sort((a, b) => a.separationDegrees - b.separationDegrees || a.id.localeCompare(b.id))
  deepSky.sort((a, b) => compareImagingCandidates(
    { id: a.id, suitability: a.suitability!, selection: a.selection!, altitude: a.maxAltitudeDegrees! },
    { id: b.id, suitability: b.suitability!, selection: b.selection!, altitude: b.maxAltitudeDegrees! }))
  result.items.push(...pairs, ...deepSky.slice(0, 2))
  return result
}
