// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import type { NightHighlights as Highlights } from '../domain/night-highlights'
import * as sky from '../domain/night-highlights'
import type { Location, Night } from '../domain/types'
import { nightBounds } from '../domain/time'
import { NightHighlights } from './NightHighlights'
import { ForecastTable } from './ForecastTable'
import { useNightHighlights } from '../hooks/useNightHighlights'
import { assessVesperaTarget } from '../domain/vespera-suitability'

afterEach(() => { cleanup(); vi.restoreAllMocks() })
const start = Date.parse('2026-12-04T02:00:00Z')
const end = Date.parse('2026-12-04T08:00:00Z')
const base: Highlights = { nightDate: '2026-12-03', status: 'ready', items: [], meteorCoverage: 'covered', warnings: [] }
const source = { label: 'Astronomy Source', url: 'https://science.nasa.gov/' }

describe('Night Highlights', () => {
  it('shows observing-zone windows, contextual source links, and equipment limits for each kind', () => {
    render(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, warnings: ['Internal source failure'], items: [
      { id: 'dso', kind: 'deep-sky', targetKind: 'nebula', title: 'Orion Nebula', summary: 'An imaging candidate.',
        windows: [{ start, end }], bestTime: start, maxAltitudeDegrees: 45, sources: [source], equipmentNote: 'Vespera II: frame the bright core.' },
      { id: 'meteor', kind: 'meteor-shower', title: 'Geminids', summary: 'An active shower.', windows: [{ start, end }],
        bestTime: start, maxAltitudeDegrees: 50, sources: [source], activity: { start, end }, peak: { start, end }, peakPrecision: 'day',
        peakStatus: 'outside-darkness', visibility: 'usable' },
      { id: 'pair', kind: 'planet-pair', title: 'Venus and Saturn', summary: 'A close pair.', bodies: ['Venus', 'Saturn'],
        windows: [{ start, end }], bestTime: start, maxAltitudeDegrees: 30, sources: [source], separationDegrees: 4.25, altitudesDegrees: [30, 35] },
    ] }} />)
    expect(screen.getByText('Vespera II · Above 30°: 8 PM – 2 AM')).toBeTruthy()
    expect(screen.getByText(/Radiant Window \(Approx\.\): 8 PM/)).toBeTruthy()
    expect(screen.getByText(/Both Above 10°: 8 PM.*About 4.3° Apart/)).toBeTruthy()
    expect(screen.getByText('Frame the bright core.')).toBeTruthy()
    expect(screen.getByText(/Watch with the unaided eye/)).toBeTruthy()
    expect(screen.getByText('Peak Around Dec 4 (UTC Date)')).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(3)
    const link = screen.getByRole('link', { name: /Learn more about Orion Nebula.*opens in a new tab/ })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noreferrer')
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByText(/next day/i)).toBeNull()
    expect(screen.getByText('Some sky highlights are unavailable.')).toBeTruthy()
    expect(screen.queryByText('Internal source failure')).toBeNull()
    expect(screen.getByText(/About 4.3° Apart Near 8 PM/)).toBeTruthy()
  })

  it('distinguishes missing coverage from no selected highlights without exposing raw warnings', () => {
    const { rerender } = render(<NightHighlights timeZone="UTC" highlights={{ ...base, meteorCoverage: 'unavailable' }} />)
    expect(screen.queryByRole('region')).toBeNull()
    rerender(<NightHighlights timeZone="UTC" showCoverageNote highlights={{ ...base, meteorCoverage: 'unavailable', warnings: ['Internal detail'] }} />)
    expect(screen.getByText(/Meteor shower information is unavailable/)).toBeTruthy()
    expect(screen.queryByText('Internal detail')).toBeNull()
    expect(screen.getByText('Sky highlights are unavailable for this night.')).toBeTruthy()
    rerender(<NightHighlights timeZone="UTC" hasSharedHighlights highlights={{ ...base, warnings: ['Internal detail'] }} />)
    expect(screen.getByText('Some sky highlights are unavailable.')).toBeTruthy()
    expect(screen.queryByText('Sky highlights are unavailable for this night.')).toBeNull()
    rerender(<NightHighlights timeZone="UTC" showCoverageNote highlights={{ ...base, status: 'no-darkness' }} />)
    expect(screen.queryByRole('region')).toBeNull()
    rerender(<NightHighlights timeZone="UTC" highlights={{ ...base, status: 'unavailable' }} />)
    expect(screen.getByText('Sky highlights are unavailable for this night.')).toBeTruthy()
  })

  it('labels an unconfirmed session and missing telescope metadata without inventing fit or brightness', () => {
    const suitability = assessVesperaTarget({ id: 'unknown', name: 'Unmeasured Nebula', kind: 'nebula',
      raHours: 5, decDegrees: 20, magnitude: null, description: 'An unmeasured target.', sources: [source] })
    render(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, items: [
      { id: 'unknown', kind: 'deep-sky', targetKind: 'nebula', title: 'Unmeasured Nebula', summary: 'An unmeasured target.',
        windows: [{ start, end }], bestTime: start + 2 * 3600000, maxAltitudeDegrees: 45, sources: [source], suitability,
        selection: { window: { start: start + 3600000, end: start + 3 * 3600000 }, weather: 'uncertain', durationMinutes: 120,
          moonlessMinutes: 0, reasons: ['Clear Forecast Unconfirmed'] } },
    ] }} />)
    expect(screen.getByText('Size Unknown · Check Framing · Visual Brightness Unknown')).toBeTruthy()
    expect(screen.getByText('Potential Window: 9 PM – 11 PM · Best Placed Near 10 PM')).toBeTruthy()
    expect(screen.getByText('Clear Forecast Unconfirmed')).toBeTruthy()
    expect(screen.queryByText(/Native Frame|Mosaic Framing|Pixels Across|Low Surface Brightness|Suggested Window/)).toBeNull()
    expect(screen.queryByText(/8 PM – 2 AM/)).toBeNull()
    expect(screen.getByRole('link', { name: /Learn more about Unmeasured Nebula.*opens in a new tab/ }).getAttribute('href')).toBe(source.url)
  })

  it('preserves a published peak instant or uncertainty range instead of inventing its midpoint', () => {
    const item = { id: 'meteor', kind: 'meteor-shower' as const, title: 'Geminids', summary: 'Active meteor shower.',
      windows: [], bestTime: null, maxAltitudeDegrees: null, sources: [source], activity: { start, end },
      peak: { start, end: start }, peakPrecision: 'hour' as const, peakStatus: 'unknown' as const, visibility: 'unavailable' as const }
    const { rerender } = render(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, items: [item] }} />)
    expect(screen.getByText('Peak Around Dec 3, 8 PM')).toBeTruthy()
    rerender(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, items: [{ ...item, peak: { start, end } }] }} />)
    expect(screen.getByText('Peak Around Dec 3, 8 PM – Dec 4, 2 AM')).toBeTruthy()
    expect(screen.queryByText(/11 PM/)).toBeNull()
    rerender(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, items: [{ ...item, peakPrecision: 'range', peak: { start, end: start + 2 * 60 * 60_000 } }] }} />)
    expect(screen.getByText('Peak Around Dec 3, 8 PM – 10 PM')).toBeTruthy()
  })

  it('retains sourced peak-night dates without inventing local clock times', () => {
    const item: sky.NightHighlight = { id: 'date-only', kind: 'meteor-shower', title: 'Quadrantids', summary: 'An active shower.',
      sources: [source], windows: [], bestTime: null, maxAltitudeDegrees: null, activity: { start, end },
      peak: { start: Date.parse('2027-01-03T00:00:00Z'), end: Date.parse('2027-01-05T00:00:00Z') },
      peakPrecision: 'date-range', peakStatus: 'outside-darkness', visibility: 'unavailable' }
    const { rerender } = render(<NightHighlights timeZone="America/Chicago" highlights={{ ...base, items: [item] }} />)
    expect(screen.getByText('Peak Night: Jan 3 – Jan 4')).toBeTruthy()
    expect(screen.queryByText(/Jan 2|6 PM/)).toBeNull()
    rerender(<NightHighlights timeZone="Pacific/Honolulu" highlights={{ ...base, items: [item] }} />)
    expect(screen.getByText('Peak Night: Jan 3 – Jan 4')).toBeTruthy()
    expect(screen.queryByText(/Jan 2|2 PM/)).toBeNull()
  })

  it('warns on the first visible coverage gap and caches skies across weather-only night updates', () => {
    function ForecastWithHighlights({ nights, location }: { nights: Night[]; location: Location }) {
      const results = useNightHighlights(nights, location)
      return <ForecastTable nights={nights} location={location} highlights={results.nights} />
    }
    const location: Location = { id: 'test', name: 'Madison', latitude: 43, longitude: -89, timeZone: 'America/Chicago' }
    const makeNight = (date: string, noDark = false): Night => {
      const bounds = nightBounds(date, location.timeZone)
      return { ...bounds, date, darkness: noDark ? 'none' : 'normal', darkIntervals: noDark ? [] : [bounds], astronomicalDarkIntervals: noDark ? [] : [bounds],
        rows: noDark ? [] : [{ ...bounds, cloudCover: 10, temperatureC: null, windSpeedKmh: null, isDark: true, moonAltitude: null, moonIllumination: null, isDarker: false }],
        windows: [], darkerWindows: [], bestWindow: null, alternatives: [], coverage: 'complete', moonIllumination: null, moonEvents: [], moonHorizonIntervals: [] }
    }
    const calculate = vi.spyOn(sky, 'buildNightHighlights').mockImplementation((_location, night) => ({ ...base, nightDate: night.date,
      status: night.darkness === 'none' ? 'no-darkness' : 'ready', meteorCoverage: night.date < '2028' ? 'covered' : 'unavailable' }))
    const nights = [makeNight('2027-12-31'), makeNight('2028-01-01', true), makeNight('2028-01-02'), makeNight('2028-01-03')]
    const { rerender } = render(<ForecastWithHighlights nights={nights} location={location} />)
    expect(screen.getAllByText(/Meteor shower information is unavailable/)).toHaveLength(1)
    expect(within(screen.getByRole('region', { name: 'Sky Highlights for 2028-01-02' })).getByText(/Meteor shower information is unavailable/)).toBeTruthy()
    expect(calculate).toHaveBeenCalledTimes(3)
    rerender(<ForecastWithHighlights nights={nights.map(night => ({ ...night, rows: night.rows.map(row => ({ ...row, temperatureC: 5 })) }))} location={{ ...location }} />)
    expect(calculate).toHaveBeenCalledTimes(3)
    rerender(<ForecastWithHighlights nights={nights} location={{ ...location, latitude: 44 }} />)
    expect(calculate).toHaveBeenCalledTimes(6)
  })
})
