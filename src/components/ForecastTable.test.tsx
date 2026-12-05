// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { ForecastTable } from './ForecastTable'
import type { ForecastRow, Location, Night } from '../domain/types'
import { HOUR, MINUTE, nightBounds } from '../domain/time'

const location: Location = { id: 'madison', name: 'Madison, Wisconsin', latitude: 43.07, longitude: -89.4, timeZone: 'America/Chicago' }
const evening = Date.parse('2026-12-03T00:00:00Z') // December 2, 6 PM in Wisconsin.
const at = (hours: number) => evening + hours * HOUR

function row(start: number, end: number, changes: Partial<ForecastRow> = {}): ForecastRow {
  return { start, end, cloudCover: 10, temperatureC: 0, windSpeedKmh: 3.218688, precipitationProbability: 0,
    isDark: true, isDarker: true, moonAltitude: -5, moonIllumination: .2, ...changes }
}

function night(changes: Partial<Night> = {}): Night {
  const dark = { start: at(0), end: at(6) }
  return { date: '2026-12-02', ...nightBounds('2026-12-02', location.timeZone), darkness: 'normal', darkIntervals: [dark],
    rows: [row(dark.start, dark.end)], moonHorizonIntervals: [{ ...dark, aboveHorizon: false }], moonEvents: [],
    windows: [], darkerWindows: [], bestWindow: null, alternatives: [], coverage: 'complete', moonIllumination: .2,
    ...changes }
}

function track(metric: string, date = 'Wed, Dec 2') {
  return screen.getByRole('group', { name: `${metric} for ${date}` })
}

function labels(element: HTMLElement) {
  return [...element.querySelectorAll('.forecast-segment')].map(segment => segment.getAttribute('aria-label'))
}

afterEach(cleanup)

describe('Five-Track Night Cards', () => {
  it('shows all five named tracks immediately in a keyboard-focusable horizontal region', () => {
    render(<ForecastTable nights={[night()]} location={location} />)
    const scroll = screen.getByRole('region', { name: 'Hourly forecast. Scroll horizontally for later hours.' })
    expect(scroll.tabIndex).toBe(0)
    const card = within(scroll).getByRole('article', { name: 'Wed, Dec 2' })
    expect(within(card).getAllByRole('group').map(group => group.getAttribute('aria-label'))).toEqual(
      ['Cloud', 'Temp', 'Wind', 'Precip', 'Moon'].map(metric => `${metric} for Wed, Dec 2`))
    expect(within(card).queryByRole('button')).toBeNull()
    expect(within(card).getAllByRole('img', { name: /illuminated|Moon phase unavailable/ })).toHaveLength(1)
    expect(card.querySelector('img.weather-icon, .lucide-thermometer, .lucide-wind')).toBeNull()
    expect(screen.queryByText(/Scroll Horizontally for Later Hours/)).toBeNull()
  })

  it.each([
    [0, 'cloud-clear'], [10.1, 'cloud-low'], [25.1, 'cloud-mid'], [50.1, 'cloud-high'], [null, 'unknown'],
  ] as const)('matches the hourly color for a nighttime minimum of %s', (cloudCover, tone) => {
    render(<ForecastTable nights={[night({ rows: [
      row(at(-1), at(0), { cloudCover: 0 }),
      row(at(0), at(1), { cloudCover }),
      row(at(1), at(2), { cloudCover: cloudCover === null ? null : 98 }),
      row(at(2), at(6), { cloudCover: null }),
    ] })]} location={location} />)
    const summary = cloudCover === null ? 'Nighttime Cloud Cover Unavailable' : `Clearest Forecast: ${cloudCover}% Cloud Cover`
    expect(screen.getByRole('img', { name: summary }).classList.contains(tone)).toBe(true)
    expect(track('Cloud').querySelector(`.forecast-segment.${tone}`)).toBeTruthy()
  })

  it('merges adjacent equal displayed values independently for each weather metric', () => {
    const rows = [10.1, 10.4, 20, 20, 20, 20].map((cloudCover, index) => row(at(index), at(index + 1), {
      cloudCover, temperatureC: index < 3 ? 0 : 10,
      windSpeedKmh: index < 2 ? 3.218688 : 6.437376,
      precipitationProbability: [0, 0, 10, 10, 10, 0][index],
    }))
    render(<ForecastTable nights={[night({ rows })]} location={location} />)
    expect(labels(track('Cloud'))).toEqual(['Cloud: 10%, 6 PM to 8 PM', 'Cloud: 20%, 8 PM to 12 AM'])
    expect(labels(track('Temp'))).toEqual(['Temp: 32°F, 6 PM to 9 PM', 'Temp: 50°F, 9 PM to 12 AM'])
    expect(labels(track('Wind'))).toEqual(['Wind: 2 mph, 6 PM to 8 PM', 'Wind: 4 mph, 8 PM to 12 AM'])
    expect(labels(track('Precip'))).toEqual(['Precip: 0%, 6 PM to 8 PM', 'Precip: 10%, 8 PM to 11 PM', 'Precip: 0%, 11 PM to 12 AM'])
    const cloudSegments = track('Cloud').querySelectorAll<HTMLElement>('.forecast-segment')
    expect(parseFloat(cloudSegments[0].style.width)).toBeCloseTo(100 / 3)
    expect(parseFloat(cloudSegments[1].style.left)).toBeCloseTo(100 / 3)
    expect(parseFloat(cloudSegments[1].style.width)).toBeCloseTo(200 / 3)
  })

  it('does not bridge null values or missing forecast intervals with a clear reading', () => {
    const rows = [
      row(at(0), at(1)), row(at(1), at(2), { cloudCover: null, precipitationProbability: null }),
      row(at(2), at(3)), row(at(4), at(5)), row(at(5), at(6)),
    ]
    render(<ForecastTable nights={[night({ rows, coverage: 'partial' })]} location={location} />)
    expect(labels(track('Cloud'))).toEqual([
      'Cloud: 10%, 6 PM to 7 PM', 'Cloud: Unavailable, 7 PM to 8 PM', 'Cloud: 10%, 8 PM to 9 PM',
      'Cloud: Unavailable, 9 PM to 10 PM', 'Cloud: 10%, 10 PM to 12 AM',
    ])
    expect(labels(track('Precip'))).toContain('Precip: Unavailable, 7 PM to 8 PM')
    expect(labels(track('Precip'))).toContain('Precip: Unavailable, 9 PM to 10 PM')
    expect(screen.getByText('Partial Forecast')).toBeTruthy()
  })

  it('clips cells to exact astronomical boundaries and preserves their common scale across nights', () => {
    const firstDark = { start: at(0) + 2 * MINUTE, end: at(12) - 22 * MINUTE }
    const secondDark = { start: firstDark.start + 86400000 + 10 * MINUTE, end: firstDark.end + 86400000 - 10 * MINUTE }
    const first = night({ darkIntervals: [firstDark], rows: [row(at(-1), at(13))] })
    const second = night({ date: '2026-12-03', start: first.start + 86400000, end: first.end + 86400000,
      darkIntervals: [secondDark], rows: [row(at(-1) + 86400000, at(13) + 86400000)] })
    render(<ForecastTable nights={[first, second]} location={location} />)
    expect(labels(track('Cloud'))).toEqual(['Cloud: 10%, 6:02 PM to 5:38 AM'])
    expect(labels(track('Cloud', 'Thu, Dec 3'))).toEqual(['Cloud: 10%, 6:12 PM to 5:28 AM'])
    const firstStrip = track('Cloud').querySelector<HTMLElement>('.forecast-dark-strip')!
    const secondStrip = track('Cloud', 'Thu, Dec 3').querySelector<HTMLElement>('.forecast-dark-strip')!
    expect(firstStrip.style.left).toBe('0%')
    expect(firstStrip.style.width).toBe('100%')
    expect(parseFloat(secondStrip.style.left)).toBeCloseTo(10 / 696 * 100)
    expect(parseFloat(secondStrip.style.width)).toBeCloseTo(676 / 696 * 100)
  })

  it('keeps equal readings separate across a gap in astronomical darkness', () => {
    render(<ForecastTable nights={[night({ darkIntervals: [{ start: at(0), end: at(2) }, { start: at(4), end: at(6) }] })]} location={location} />)
    expect(labels(track('Cloud'))).toEqual(['Cloud: 10%, 6 PM to 8 PM', 'Cloud: 10%, 10 PM to 12 AM'])
    expect(track('Cloud').querySelectorAll('.forecast-dark-strip')).toHaveLength(2)
  })

  it('merges a continuous reading across midnight without changing its observing date', () => {
    const dark = { start: at(4), end: at(8) }
    render(<ForecastTable nights={[night({ darkIntervals: [dark], rows: [row(at(4), at(6)), row(at(6), at(8))] })]} location={location} />)
    expect(screen.getByRole('article', { name: 'Wed, Dec 2' })).toBeTruthy()
    expect(labels(track('Cloud'))).toEqual(['Cloud: 10%, 10 PM to 2 AM'])
  })

  it('labels the upcoming rise and set inline without moving the exact horizon transitions', () => {
    const rise = at(2.5), set = at(5.25)
    render(<ForecastTable nights={[night({
      moonHorizonIntervals: [{ start: at(0), end: rise, aboveHorizon: false }, { start: rise, end: set, aboveHorizon: true }, { start: set, end: at(6), aboveHorizon: false }],
      moonEvents: [{ time: at(-1), type: 'set' }, { time: rise, type: 'rise' }, { time: set, type: 'set' }, { time: at(6), type: 'rise' }],
    })]} location={location} />)
    expect(labels(track('Moon'))).toEqual([
      'Moon: Below Horizon (Rise 8:30 PM), 6 PM to 8:30 PM',
      'Moon: Above Horizon (Set 11:15 PM), 8:30 PM to 11:15 PM',
      'Moon: Below Horizon, 11:15 PM to 12 AM',
    ])
    expect(within(track('Moon')).getByText('Below Horizon (Rise 8:30 PM)')).toBeTruthy()
    expect(within(track('Moon')).getByText('Above Horizon (Set 11:15 PM)')).toBeTruthy()
    expect(screen.queryByText(/Set 5 PM/)).toBeNull()
    expect(screen.queryByText(/Rise 12 AM/)).toBeNull()
    expect(track('Moon').querySelector('.forecast-moon-event')).toBeNull()
    const segments = track('Moon').querySelectorAll<HTMLElement>('.forecast-segment')
    expect(segments).toHaveLength(3)
    expect(segments[0].title).toBe('Moon: Below Horizon (Rise 8:30 PM), 6 PM – 8:30 PM')
    expect(segments[1].title).toBe('Moon: Above Horizon (Set 11:15 PM), 8:30 PM – 11:15 PM')
    expect(parseFloat(segments[0].style.width)).toBeCloseTo(2.5 / 6 * 100)
    expect(parseFloat(segments[1].style.left)).toBeCloseTo(2.5 / 6 * 100)
    expect(parseFloat(segments[1].style.width)).toBeCloseTo((5.25 - 2.5) / 6 * 100)
    expect(parseFloat(segments[2].style.left)).toBeCloseTo(5.25 / 6 * 100)
  })

  it('shows a continuous Moon state without inventing an event, and retains unknown astronomy', () => {
    const mounted = render(<ForecastTable nights={[night({ moonHorizonIntervals: [{ start: at(0), end: at(6), aboveHorizon: true }] })]} location={location} />)
    expect(labels(track('Moon'))).toEqual(['Moon: Above Horizon, 6 PM to 12 AM'])
    expect(track('Moon').querySelector('.forecast-moon-event')).toBeNull()
    mounted.rerender(<ForecastTable nights={[night({ moonHorizonIntervals: [{ start: at(0), end: at(6), aboveHorizon: null }] })]} location={location} />)
    expect(labels(track('Moon'))).toEqual(['Moon: Unavailable, 6 PM to 12 AM'])
    expect(track('Moon').querySelector('.moon-up, .moon-down')).toBeNull()
  })

  it('distinguishes no astronomical night from unavailable darkness without fabricated bars', () => {
    const mounted = render(<ForecastTable nights={[night({ darkness: 'none', darkIntervals: [], rows: [], coverage: 'missing' })]} location={location} />)
    expect(screen.getByText('No Astronomical Night')).toBeTruthy()
    expect(track('Cloud').querySelector('.forecast-segment')).toBeNull()
    mounted.rerender(<ForecastTable nights={[night({ darkness: 'unavailable', darkIntervals: [], rows: [], coverage: 'missing' })]} location={location} />)
    expect(screen.getByText('Dark Hours Unavailable')).toBeTruthy()
    expect(screen.queryByText('No Astronomical Night')).toBeNull()
    expect(track('Moon').querySelector('.forecast-segment')).toBeNull()
  })

  it('preserves the extra elapsed hour at a fall clock change and supplies local row times', () => {
    const before = night({ date: '2026-10-31', ...nightBounds('2026-10-31', location.timeZone),
      darkIntervals: [{ start: Date.parse('2026-10-31T23:00:00Z'), end: Date.parse('2026-11-01T12:00:00Z') }] })
    const after = night({ date: '2026-11-01', ...nightBounds('2026-11-01', location.timeZone),
      darkIntervals: [{ start: Date.parse('2026-11-02T00:00:00Z'), end: Date.parse('2026-11-02T12:00:00Z') }] })
    before.rows = [row(before.darkIntervals[0].start, before.darkIntervals[0].end)]
    after.rows = [row(after.darkIntervals[0].start, after.darkIntervals[0].end)]
    render(<ForecastTable nights={[before, after]} location={location} />)
    const beforeStrip = track('Cloud', 'Sat, Oct 31').querySelector<HTMLElement>('.forecast-dark-strip')!
    const afterStrip = track('Cloud', 'Sun, Nov 1').querySelector<HTMLElement>('.forecast-dark-strip')!
    expect(beforeStrip.style.width).toBe('100%')
    expect(parseFloat(afterStrip.style.width)).toBeCloseTo(12 / 13 * 100)
    const laterNight = screen.getByRole('article', { name: 'Sun, Nov 1' })
    expect(within(laterNight).getByText('Clock Change · See Row Times')).toBeTruthy()
    expect(within(laterNight).getByText('Local Time')).toBeTruthy()
    expect(document.querySelector('.forecast-time-header')?.textContent?.match(/1 AM/g)).toHaveLength(2)
  })

  it('fills the full night from dusk to dawn, marking only missing hours as unknown', () => {
    render(<ForecastTable nights={[night({
      astronomicalDarkIntervals: [{ start: at(0), end: at(6) }],
      darkIntervals: [{ start: at(3), end: at(6) }],
      rows: [row(at(0), at(1), { cloudCover: 50 }), row(at(3), at(6))],
      moonHorizonIntervals: [{ start: at(0), end: at(1), aboveHorizon: false }, { start: at(1), end: at(6), aboveHorizon: true }],
      moonEvents: [{ time: at(1), type: 'rise' }],
    })]} location={location} />)
    const card = screen.getByRole('article', { name: 'Wed, Dec 2' })
    expect(within(card).queryByText(/^Dark\s*\d/)).toBeNull()
    expect(within(card).queryByText(/^Remaining From/)).toBeNull()
    expect(labels(track('Cloud'))).toEqual(['Cloud: 50%, 6 PM to 7 PM', 'Cloud: Unavailable, 7 PM to 9 PM', 'Cloud: 10%, 9 PM to 12 AM'])
    expect(track('Cloud').querySelectorAll('.forecast-segment.unknown')).toHaveLength(1)
    const strip = track('Cloud').querySelector<HTMLElement>('.forecast-dark-strip')!
    expect(strip.style.left).toBe('0%')
    expect(strip.style.width).toBe('100%')
    expect(screen.getByText('Below Horizon (Rise 7 PM)')).toBeTruthy()
  })
})
