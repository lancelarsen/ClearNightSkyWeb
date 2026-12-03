import { Body, Equator, Horizon, Illumination, Observer, SearchAltitude, SearchRiseSet } from 'astronomy-engine'
import type { DarknessStatus, Location, MoonConditions, MoonEvent, MoonTimeline, TimeInterval } from './types'
import { DAY } from './time'

export interface AstronomyProvider {
  darkness(location: Location, bounds: TimeInterval): { status: DarknessStatus; intervals: TimeInterval[] }
  moon(location: Location, instant: number): MoonConditions
  moonTransitions(location: Location, bounds: TimeInterval): number[]
  moonTimeline?(location: Location, bounds: TimeInterval): MoonTimeline
}

function observer(location: Location): Observer {
  if (!Number.isFinite(location.latitude) || Math.abs(location.latitude) > 90
    || !Number.isFinite(location.longitude) || Math.abs(location.longitude) > 180) {
    throw new RangeError('Invalid observing coordinates.')
  }
  return new Observer(location.latitude, location.longitude, 0)
}

export function altitude(body: Body, location: Location, instant: number): number {
  const site = observer(location), date = new Date(instant)
  const equatorial = Equator(body, date, site, true, true)
  return Horizon(date, site, equatorial.ra, equatorial.dec).altitude
}

function crossings(body: Body, location: Location, bounds: TimeInterval, angle: number): number[] {
  const site = observer(location), result: number[] = []
  for (const direction of [-1, 1]) {
    let cursor = bounds.start
    for (let count = 0; count < 4 && cursor < bounds.end; count++) {
      const found = SearchAltitude(body, site, direction, new Date(cursor), (bounds.end - cursor) / DAY, angle)
      if (!found) break
      const instant = found.date.getTime()
      if (instant > bounds.start && instant < bounds.end) result.push(instant)
      cursor = instant + 1000
    }
  }
  return result.sort((a, b) => a - b)
}

export const astronomy: AstronomyProvider = {
  moonTimeline: moonHorizonTimeline,
  darkness(location, bounds) {
    try {
      const edges = [bounds.start, ...crossings(Body.Sun, location, bounds, -18), bounds.end]
      const intervals = edges.slice(0, -1).flatMap((start, i) => {
        const end = edges[i + 1]
        return end > start && altitude(Body.Sun, location, (start + end) / 2) < -18 ? [{ start, end }] : []
      })
      const status = intervals.length === 0 ? 'none'
        : intervals.length === 1 && intervals[0].start === bounds.start && intervals[0].end === bounds.end
          ? 'continuous' : 'normal'
      return { status, intervals }
    } catch {
      return { status: 'unavailable', intervals: [] }
    }
  },
  moon(location, instant) {
    return { illumination: Illumination(Body.Moon, new Date(instant)).phase_fraction, altitude: altitude(Body.Moon, location, instant) }
  },
  moonTransitions(location, bounds) {
    const result = crossings(Body.Moon, location, bounds, 0)
    // Include an illumination threshold crossing so darker tags do not span it.
    const fraction = (t: number) => Illumination(Body.Moon, new Date(t)).phase_fraction - 0.25
    let low = bounds.start, high = bounds.end
    if (fraction(low) * fraction(high) < 0) {
      const initialSign = Math.sign(fraction(low))
      while (high - low > 1000) {
        const middle = (low + high) / 2
        if (Math.sign(fraction(middle)) === initialSign) low = middle
        else high = middle
      }
      result.push(Math.round((low + high) / 2))
    }
    return result.sort((a, b) => a - b)
  },
}

/** Apparent upper-limb horizon events, including standard atmospheric refraction.
 * Independent from the geometric center/illumination transitions used for ranking.
 */
export function moonHorizonTimeline(location: Location, bounds: TimeInterval): MoonTimeline {
  const unknown = { moonHorizonIntervals: [{ ...bounds, aboveHorizon: null }], moonEvents: [] }
  if (!Number.isFinite(bounds.start) || !Number.isFinite(bounds.end) || bounds.end <= bounds.start) return { moonHorizonIntervals: [], moonEvents: [] }
  try {
    const site = observer(location)
    const next = (start: number, type: MoonEvent['type']): MoonEvent | null => {
      // A full lunar cycle also resolves always-up/down nights near the poles.
      const found = SearchRiseSet(Body.Moon, site, type === 'rise' ? 1 : -1, new Date(start), 40)
      return found ? { time: found.date.getTime(), type } : null
    }
    const nextEvents = [next(bounds.start, 'rise'), next(bounds.start, 'set')]
      .filter((event): event is MoonEvent => event !== null).sort((a, b) => a.time - b.time)
    if (!nextEvents.length) return unknown
    let aboveHorizon = nextEvents[0].type === 'set'
    let start = bounds.start
    let event: MoonEvent | null = nextEvents[0]
    const moonEvents: MoonEvent[] = [], moonHorizonIntervals: MoonTimeline['moonHorizonIntervals'] = []
    while (event && event.time < bounds.end) {
      if (event.time > start) moonHorizonIntervals.push({ start, end: event.time, aboveHorizon })
      moonEvents.push(event)
      aboveHorizon = event.type === 'rise'
      start = event.time
      event = next(event.time + 1000, aboveHorizon ? 'set' : 'rise')
    }
    if (start < bounds.end) moonHorizonIntervals.push({ start, end: bounds.end, aboveHorizon })
    return { moonHorizonIntervals, moonEvents }
  } catch { return unknown }
}
