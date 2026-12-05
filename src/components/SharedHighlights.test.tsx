// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { DeepSkyHighlight, MeteorHighlight, PlanetPairHighlight } from '../domain/night-highlights'
import type { SharedHighlight } from '../domain/shared-highlights'
import { SharedHighlights } from './SharedHighlights'

afterEach(cleanup)
const start = Date.parse('2026-12-06T02:00:00Z')
const target: DeepSkyHighlight = { id: 'm42', kind: 'deep-sky', title: 'Orion Nebula', summary: 'A stellar nursery.', targetKind: 'nebula',
  windows: [{ start, end: start + 6 * 3600000 }], bestTime: start, maxAltitudeDegrees: 60,
  sources: [{ label: 'NASA Object Guide', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/' }],
  equipmentNote: 'Vespera II: frame the bright core.' }
const shared = (item: SharedHighlight['item'] = target): SharedHighlight => ({ item, nights: [
  { date: '2026-12-05', item },
  { date: '2026-12-06', item: { ...item, windows: [{ start: start + 25 * 3600000, end: start + 28 * 3600000 }], bestTime: start + 26 * 3600000 } },
] })
const open = async (container: HTMLElement) => {
  const details = container.querySelector('details')!
  await userEvent.setup().click(details.querySelector('summary')!)
  return details
}
const datedValue = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling as HTMLElement
const datedRow = (label: string) => screen.getByRole('rowheader', { name: label }).closest('tr')!
const datedWindow = (label: string) => within(datedRow(label)).getAllByRole('cell')[0]

describe('Shared Highlights', () => {
  it('renders no panel when nothing is common', () => {
    const { container } = render(<SharedHighlights highlights={[]} timeZone="America/Chicago" />)
    expect(container.childElementCount).toBe(0)
  })

  it('uses a collapsed native disclosure that opens and closes from its summary', async () => {
    const { container } = render(<SharedHighlights highlights={[shared()]} timeZone="America/Chicago" />)
    const details = container.querySelector('details')!
    const summary = details.querySelector('summary')!
    expect(details.open).toBe(false)
    expect(summary.textContent).toContain('Highlights Across All Days')
    expect(summary.textContent).toContain('1')
    await userEvent.setup().click(summary)
    expect(details.open).toBe(true)
    await userEvent.setup().click(summary)
    expect(details.open).toBe(false)
  })

  it('shows shared content once and keeps different local windows under their observing dates', async () => {
    const { container } = render(<SharedHighlights highlights={[shared()]} timeZone="America/Chicago" />)
    await open(container)
    expect(screen.getAllByText('A stellar nursery.', { exact: false })).toHaveLength(1)
    const links = screen.getAllByRole('link', { name: /Learn more about Orion Nebula/ })
    expect(links).toHaveLength(1)
    expect(new URL(links[0].getAttribute('href')!).protocol).toBe('https:')
    expect(links[0].getAttribute('target')).toBe('_blank')
    expect(links[0].getAttribute('rel')).toContain('noreferrer')
    expect(screen.getAllByText('Frame the bright core.')).toHaveLength(1)
    expect(datedWindow('Sat, Dec 5').textContent).toBe('8 PM – 2 AM')
    expect(datedWindow('Sun, Dec 6').textContent).toBe('9 PM – 12 AM')
    expect(screen.queryByText(/next day|Dec 5 night|Dec 6 night/i)).toBeNull()
    expect(container.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0)
  })

  it('retains daily meteor visibility without reusing the first night window and states the peak once', async () => {
    const meteor: MeteorHighlight = { ...target, kind: 'meteor-shower', id: 'gem', title: 'Geminids', summary: 'An active shower.',
      activity: { start, end: start + 20 * 86400000 }, peak: { start: Date.parse('2026-12-14T14:00:00Z'), end: Date.parse('2026-12-14T14:00:00Z') },
      peakPrecision: 'hour', peakStatus: 'outside-darkness', visibility: 'usable' }
    const entry = shared(meteor)
    entry.nights[1].item = { ...meteor, windows: [], bestTime: null, maxAltitudeDegrees: null, visibility: 'below-threshold' }
    entry.nights.push({ date: '2026-12-07', item: { ...meteor, windows: [], bestTime: null, maxAltitudeDegrees: null, visibility: 'unavailable' } })
    const { container } = render(<SharedHighlights highlights={[entry]} timeZone="America/Chicago" />)
    await open(container)
    expect(screen.getAllByText('Peak Around Dec 14, 8 AM')).toHaveLength(1)
    expect(datedValue('Sat, Dec 5').textContent).toBe('8 PM – 2 AM')
    expect(datedValue('Sun, Dec 6').textContent).toBe('The radiant stays low during dark hours.')
    expect(screen.queryByText('Mon, Dec 7', { selector: 'dt' })).toBeNull()
    expect(screen.queryByText('Local visibility is unavailable.')).toBeNull()
    expect(screen.getAllByText(/Watch with the unaided eye/)).toHaveLength(1)
  })

  it('explains telescope fit once while retaining each night selected session and conditions', async () => {
    const first: DeepSkyHighlight = { ...target,
      suitability: { tier: 'preferred', framing: 'native', scale: 'comfortable', estimatedMajorPixels: 1506,
        surfaceBrightness: null, imagingValue: 66, reasons: ['Native Frame Candidate', 'About 1,506 Pixels Across'], cautions: [] },
      selection: { window: { start: start + 3600000, end: start + 3 * 3600000 }, weather: 'clear', durationMinutes: 120,
        moonlessMinutes: 120, reasons: ['2h Continuous Clear Sky', 'Moon Below Horizon Throughout'] },
      bestTime: start + 2 * 3600000 }
    const second: DeepSkyHighlight = { ...first,
      windows: [{ start: start + 24 * 3600000, end: start + 30 * 3600000 }],
      selection: { window: { start: start + 25 * 3600000, end: start + 28 * 3600000 }, weather: 'uncertain', durationMinutes: 180,
        moonlessMinutes: 0, reasons: ['Clear Forecast Unconfirmed'] },
      bestTime: start + 27 * 3600000 }
    const { container } = render(<SharedHighlights highlights={[{ item: first, nights: [
      { date: '2026-12-05', item: first }, { date: '2026-12-06', item: second },
    ] }]} timeZone="America/Chicago" />)
    await open(container)
    expect(screen.getAllByText(/Native Frame Candidate · About 1,506 Pixels Across/)).toHaveLength(1)
    expect(screen.getAllByRole('link', { name: /Learn more about Orion Nebula/ })).toHaveLength(1)
    expect(screen.getAllByText('Frame the bright core.')).toHaveLength(1)
    const firstDate = within(datedRow('Sat, Dec 5'))
    const secondDate = within(datedRow('Sun, Dec 6'))
    expect(screen.getByRole('columnheader', { name: 'Window' })).toBeTruthy()
    expect(screen.getByRole('columnheader', { name: 'Best Near' })).toBeTruthy()
    expect(firstDate.getByText('Suggested Window:')).toBeTruthy()
    expect(firstDate.getByText('9 PM – 11 PM')).toBeTruthy()
    expect(firstDate.getByText('10 PM')).toBeTruthy()
    expect(firstDate.getByText('2h Clear')).toBeTruthy()
    expect(firstDate.getByText('Moon Below Horizon Throughout')).toBeTruthy()
    expect(firstDate.queryByText(/Unconfirmed|Potential Window/)).toBeNull()
    expect(secondDate.getByText('Potential Window:')).toBeTruthy()
    expect(secondDate.getByText('9 PM – 12 AM')).toBeTruthy()
    expect(secondDate.getByText('11 PM')).toBeTruthy()
    expect(secondDate.getByText('Clear Sky Unconfirmed')).toBeTruthy()
    expect(secondDate.queryByText(/Moon Below|Suggested Window/)).toBeNull()
    expect(screen.queryByText(/8 PM – 2 AM|next day/i)).toBeNull()
  })

  it('shares a Moon note only when every dated session contains it', async () => {
    const note = 'Moon Below Horizon Throughout'
    const occurrence = (offsetHours: number): DeepSkyHighlight => ({ ...target,
      selection: { window: { start: start + offsetHours * 3600000, end: start + (offsetHours + 2) * 3600000 },
        weather: 'uncertain', durationMinutes: 120, moonlessMinutes: 120, reasons: ['Clear Forecast Unconfirmed', note] },
      bestTime: start + (offsetHours + 1) * 3600000 })
    const first = occurrence(0), second = occurrence(25), third = occurrence(50)
    const entry: SharedHighlight = { item: first, nights: [
      { date: '2026-12-05', item: first }, { date: '2026-12-06', item: second }, { date: '2026-12-07', item: third },
    ] }
    const { container, rerender } = render(<SharedHighlights highlights={[entry]} timeZone="America/Chicago" />)
    await open(container)
    expect(screen.getAllByText(`${note} · All Listed Windows`)).toHaveLength(1)
    expect(within(screen.getByRole('table')).queryByText(/Moon Below/)).toBeNull()
    expect(within(datedRow('Mon, Dec 7')).getByText('10 PM – 12 AM')).toBeTruthy()
    expect(within(datedRow('Mon, Dec 7')).getByText('11 PM')).toBeTruthy()

    const partial: DeepSkyHighlight = { ...third, selection: { ...third.selection!, moonlessMinutes: 45,
      reasons: ['Clear Forecast Unconfirmed', '45m With Moon Below Horizon'] } }
    const changed = { ...entry, nights: [...entry.nights.slice(0, 2), { date: '2026-12-07', item: partial }] }
    rerender(<SharedHighlights highlights={[changed]} timeZone="America/Chicago" />)
    expect(screen.queryByText(/All Listed Windows/)).toBeNull()
    for (const date of ['Sat, Dec 5', 'Sun, Dec 6']) expect(within(datedRow(date)).getByText(note)).toBeTruthy()
    expect(within(datedRow('Mon, Dec 7')).getByText('45m With Moon Below Horizon')).toBeTruthy()
    expect(within(datedRow('Mon, Dec 7')).queryByText(/Throughout/)).toBeNull()

    changed.nights[2].item = { ...partial, selection: { ...partial.selection!, moonlessMinutes: 0, reasons: ['Clear Forecast Unconfirmed'] } }
    rerender(<SharedHighlights highlights={[changed]} timeZone="America/Chicago" />)
    expect(screen.queryByText(/All Listed Windows/)).toBeNull()
    expect(within(datedRow('Mon, Dec 7')).queryByText(/Moon Below/)).toBeNull()
    expect(screen.getAllByText(note)).toHaveLength(2)

    changed.nights[2].item = { ...third, windows: [], selection: undefined, bestTime: null }
    rerender(<SharedHighlights highlights={[changed]} timeZone="America/Chicago" />)
    expect(screen.queryByRole('rowheader', { name: 'Mon, Dec 7' })).toBeNull()
    expect(screen.queryByText(/All Listed Windows/)).toBeNull()
    expect(screen.getAllByText(note)).toHaveLength(2)
  })

  it('keeps each pair separation and closest sampled time with its own dated window', async () => {
    const pair: PlanetPairHighlight = { ...target, kind: 'planet-pair', id: 'moon-jupiter', title: 'Moon and Jupiter',
      bodies: ['Moon', 'Jupiter'], separationDegrees: 2.24, altitudesDegrees: [30, 40], bestTime: start + 2 * 3600000 }
    const entry = shared(pair)
    entry.nights[1].item = { ...pair, ...entry.nights[1].item, separationDegrees: 4.36, bestTime: start + 26 * 3600000 } as PlanetPairHighlight
    const { container } = render(<SharedHighlights highlights={[entry]} timeZone="America/Chicago" />)
    await open(container)
    expect(within(datedValue('Sat, Dec 5')).getByText('8 PM – 2 AM · About 2.2° Apart Near 10 PM')).toBeTruthy()
    expect(within(datedValue('Sun, Dec 6')).getByText('9 PM – 12 AM · About 4.4° Apart Near 10 PM')).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /Learn more about Moon and Jupiter/ })).toHaveLength(1)
  })

  it('formats a DST-night window in the observing zone without assigning an extra day label', async () => {
    const first = { ...target, windows: [{ start: Date.parse('2026-11-01T04:00:00Z'), end: Date.parse('2026-11-01T09:00:00Z') }] }
    const entry: SharedHighlight = { item: first, nights: [
      { date: '2026-10-31', item: first }, { date: '2026-11-01', item: { ...target, windows: [{ start: Date.parse('2026-11-02T05:00:00Z'), end: Date.parse('2026-11-02T09:00:00Z') }] } },
    ] }
    const { container } = render(<SharedHighlights highlights={[entry]} timeZone="America/New_York" />)
    await open(container)
    expect(datedWindow('Sat, Oct 31').textContent).toBe('12 AM – 4 AM')
    expect(datedWindow('Sun, Nov 1').textContent).toBe('12 AM – 4 AM')
    expect(screen.queryByText(/Nov 2/)).toBeNull()
  })
})
