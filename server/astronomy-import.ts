import type { FixedTarget, MeteorShower } from '../src/domain/night-highlights'
import type { TimeInterval } from '../src/domain/types'

export const OPENNGC_URL = 'https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/NGC.csv'
export const OPENNGC_ADDENDUM_URL = 'https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/addendum.csv'
export const IMO_URL = 'https://www.imo.net/calendar/'
export const DAY = 86_400_000
const object = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Invalid source object.')
  return v as Record<string, unknown>
}
const text = (v: unknown, max = 120): string => {
  if (typeof v !== 'string' || !v.trim() || v.length > max || /[<>]/.test(v) || [...v].some(char => char.charCodeAt(0) < 32)) throw new Error('Invalid source text.')
  return v.trim()
}
const numberOrNull = (v: string) => v.trim() && Number.isFinite(Number(v)) ? Number(v) : null
function coordinate(value: string, isRa: boolean): number {
  const match = /^([+-]?)(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)$/.exec(value)
  if (!match) throw new Error('Invalid coordinates.')
  const [, sign, whole, minute, second] = match
  // Upstream has rounded seconds such as IC3322A's 12:60.0; arithmetic carries them.
  if (+minute >= 60 || +second > 60 || (isRa && sign === '-')) throw new Error('Invalid coordinates.')
  const result = (+whole + +minute / 60 + +second / 3600) * (sign === '-' ? -1 : 1)
  if (isRa ? result >= 24 : Math.abs(result) > 90) throw new Error('Invalid coordinates.')
  return result
}
/** OpenNGC's semicolon CSV includes quoted fields and doubled quotes. */
function csvRows(csv: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false
  const pushField = () => {
    if (row.length >= 100) throw new Error('Too many CSV columns.')
    row.push(field.replace(/\r$/, '')); field = ''
  }
  const pushRow = () => {
    if (row.some(Boolean)) {
      if (rows.length >= 20_000) throw new Error('Unexpected catalogue size.')
      rows.push(row)
    }
    row = []
  }
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i]
    if (char === '"') {
      if (quoted && csv[i + 1] === '"') { field += '"'; i++ } else quoted = !quoted
    } else if (!quoted && (char === ';' || char === '\n')) {
      pushField()
      if (char === '\n') pushRow()
    } else field += char
    if (field.length > 65_536) throw new Error('CSV field too large.')
  }
  if (quoted) throw new Error('Truncated CSV.')
  if (field || row.length) { pushField(); pushRow() }
  return rows
}
export function parseOpenNgc(csv: string): FixedTarget[] {
  const [header, ...rows] = csvRows(csv)
  const columns = ['Name', 'Type', 'RA', 'Dec', 'MajAx', 'MinAx', 'V-Mag', 'M', 'Common names']
  if (!header || columns.some(column => !header.includes(column))) throw new Error('OpenNGC columns changed.')
  const kinds: Record<string, FixedTarget['kind']> = { G: 'galaxy', GPair: 'galaxy', GTrpl: 'galaxy', GGroup: 'galaxy', OCl: 'cluster', GCl: 'cluster', Cl: 'cluster', Neb: 'nebula', HII: 'nebula', EmN: 'nebula', RfN: 'nebula', SNR: 'nebula', PN: 'nebula', 'Cl+N': 'nebula' }
  const targets: FixedTarget[] = [], ids = new Set<string>()
  for (const row of rows) {
    if (row.length !== header.length) throw new Error('Malformed OpenNGC row.')
    const field = (name: string) => row[header.indexOf(name)].trim()
    const type = field('Type')
    if (!Object.hasOwn(kinds, type)) continue // Stars, duplicates, nonexistent and unknown records are not imaging targets.
    const kind = kinds[type]
    const id = text(field('Name')).toLowerCase()
    if (ids.has(id)) throw new Error('Duplicate catalogue identifier.')
    ids.add(id)
    const major = numberOrNull(field('MajAx')), minor = numberOrNull(field('MinAx'))
    const magnitude = numberOrNull(field('V-Mag'))
    if (magnitude !== null && (magnitude < -10 || magnitude > 40)) throw new Error('Invalid magnitude.')
    const messier = field('M') && /^\d{1,3}$/.test(field('M')) ? `M${Number(field('M'))}` : ''
    const designation = messier || field('Name')
    const common = field('Common names').split(',')[0]
    const name = common ? `${text(common)} (${designation})` : designation
    targets.push({ id, name, kind, raHours: coordinate(field('RA'), true), decDegrees: coordinate(field('Dec'), false), magnitude,
      ...(major !== null && minor !== null && major > 0 && minor > 0 && major < 30_000 && minor <= major ? { angularSizeArcmin: [major, minor] as [number, number] } : {}),
      equipmentNote: `Search ${designation} in Singularity and check framing.`,
      sources: [{ label: 'OpenNGC', url: 'https://github.com/mattiaverga/OpenNGC' }] })
  }
  return targets
}

/** Decode only React Router's JSON reference table, never execute source scripts. */
function decodeCalendar(html: string): Record<string, unknown> {
  const match = /streamController\.enqueue\(("(?:[^"\\]|\\.)*")\)/.exec(html)
  if (!match) throw new Error('IMO calendar data changed.')
  const table: unknown = JSON.parse(JSON.parse(match[1]))
  if (!Array.isArray(table) || table.length > 20_000) throw new Error('Invalid IMO data.')
  let visits = 0
  const expand = (index: unknown, depth = 0): unknown => {
    if (++visits > 50_000 || depth > 20 || !Number.isInteger(index)) throw new Error('Invalid IMO references.')
    if (index === -5) return null // React Router's undefined marker.
    if ((index as number) < 0 || (index as number) >= table.length) throw new Error('Invalid IMO index.')
    const value = table[index as number]
    if (Array.isArray(value)) return value.map(item => expand(item, depth + 1))
    if (value && typeof value === 'object') {
      const result: Record<string, unknown> = Object.create(null)
      for (const [key, ref] of Object.entries(value)) {
        if (!/^_\d+$/.test(key)) throw new Error('Invalid IMO key.')
        const name = expand(Number(key.slice(1)), depth + 1)
        if (typeof name !== 'string' || ['__proto__', 'prototype', 'constructor'].includes(name)) throw new Error('Invalid IMO key.')
        result[name] = expand(ref, depth + 1)
      }
      return result
    }
    return value
  }
  const root = object(expand(0))
  return object(object(root.loaderData)['pages/calendar/index'])
}
function sourceDate(year: number, monthDay: unknown): number {
  const value = text(monthDay, 5)
  if (!/^\d{2}-\d{2}$/.test(value) || !Number.isInteger(year) || year < 2000 || year > 2200) throw new Error('Invalid IMO date.')
  const iso = `${year}-${value}`
  const result = Date.parse(`${iso}T00:00:00Z`)
  if (!Number.isFinite(result) || new Date(result).toISOString().slice(0, 10) !== iso) throw new Error('Invalid IMO date.')
  return result
}
export function parseImoCalendar(html: string): { meteors: MeteorShower[]; coverage: TimeInterval[]; version: string } {
  const data = decodeCalendar(html), version = text(data.renderedOn, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(version)) throw new Error('Invalid IMO edition.')
  sourceDate(Number(version.slice(0, 4)), version.slice(5))
  if (!Array.isArray(data.showers) || data.showers.length < 1 || data.showers.length > 100) throw new Error('Invalid IMO showers.')
  const ids = new Set<string>()
  const meteors: MeteorShower[] = data.showers.map(value => {
    const item = object(value), peak = object(item.nextPeak), active = object(item.activity)
    const year = peak.year as number, peakStart = sourceDate(year, peak.start)
    const peakEndYear = String(peak.end) < String(peak.start) ? year + 1 : year
    const peakEnd = sourceDate(peakEndYear, peak.end) + DAY
    const activeYear = String(active.start) > String(peak.start) ? year - 1 : year
    const activeEndYear = String(active.end) < String(active.start) ? activeYear + 1 : activeYear
    const start = sourceDate(activeYear, active.start), end = sourceDate(activeEndYear, active.end) + DAY
    if (end <= start || end - start > 180 * DAY || peakStart < start || peakEnd > end) throw new Error('Inconsistent IMO activity.')
    const id = text(item.id, 80)
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid IMO identifier.')
    const annualId = `${year}-${id}`
    if (ids.has(annualId)) throw new Error('Duplicate IMO identifier.')
    ids.add(annualId)
    // Source says peak *night*, not an exact UTC instant. Preserve its two calendar dates.
    // Radiant epoch is not documented by this page, so no J2000 position is invented.
    return { id: annualId, name: text(item.name), active: { start, end },
      peak: { start: peakStart, end: peakEnd }, peakPrecision: 'date-range',
      sources: [{ label: 'International Meteor Organization (IMO)', url: IMO_URL }] }
  })
  return { meteors, coverage: meteors.map(item => item.active), version }
}
