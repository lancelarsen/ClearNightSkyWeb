import type { TimeInterval } from './types'

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export function assertTimeZone(timeZone: string): void {
  if (!timeZone) throw new RangeError('The observing location needs a time zone.')
  new Intl.DateTimeFormat('en-US', { timeZone }).format(0)
}

function localParts(instant: number, timeZone: string) {
  assertTimeZone(timeZone)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(instant)
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]))
}

export function localDate(instant: number, timeZone: string): string {
  const p = localParts(instant, timeZone)
  return `${p.year}-${p.month}-${p.day}`
}

export function addCalendarDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/** Noon avoids US DST folds/gaps. Resolve each date independently, never add 24h. */
export function localNoon(date: string, timeZone: string): number {
  assertTimeZone(timeZone)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('Invalid observing date.')
  const [year, month, day] = date.split('-').map(Number)
  const desired = Date.UTC(year, month - 1, day, 12)
  let instant = desired
  for (let attempt = 0; attempt < 4; attempt++) {
    const p = localParts(instant, timeZone)
    const actual = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
    const shift = desired - actual
    instant += shift
    if (shift === 0) return instant
  }
  throw new RangeError('The observing date could not be resolved in this time zone.')
}

export function observingDate(instant: number, timeZone: string): string {
  const date = localDate(instant, timeZone)
  return instant < localNoon(date, timeZone) ? addCalendarDays(date, -1) : date
}

export function nightBounds(date: string, timeZone: string): TimeInterval {
  return { start: localNoon(date, timeZone), end: localNoon(addCalendarDays(date, 1), timeZone) }
}

export function formatTime(instant: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(instant)
}

export function formatNightDate(date: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long', month: 'short', day: 'numeric' })
    .format(localNoon(date, timeZone))
}
