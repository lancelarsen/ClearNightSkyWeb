// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as sky from '../domain/night-highlights'
import type { CatalogResponse } from '../domain/catalog-sources'
import type { ForecastRow, Location, Night } from '../domain/types'
import { fetchSkyCatalog } from '../services/astronomy-catalog'
import { useNightHighlights } from './useNightHighlights'

vi.mock('../services/astronomy-catalog')
const start = Date.parse('2026-12-06T00:00:00Z'), end = start + 8 * 3600000
const location: Location = { id: 'madison', name: 'Madison', latitude: 43, longitude: -89, timeZone: 'America/Chicago' }
const payload = (version = 'v1'): CatalogResponse => ({ schemaVersion: 1, catalog: { version, deepSky: [], meteors: [], meteorCoverage: { start, end } },
  sources: [{ id: 'imo', status: 'bundled', sourceUrl: 'https://www.imo.net/calendar/', fetchedAt: start, checkedAt: null, stale: true, recordCount: 0, coverage: [] }] })
const row = (from: number, to: number, cloudCover: number | null = 10): ForecastRow => ({ start: from, end: to, cloudCover,
  temperatureC: null, windSpeedKmh: null, isDark: true, moonAltitude: null, moonIllumination: null, isDarker: false })
const night = (): Night => ({ start, end, date: '2026-12-05', darkness: 'normal', astronomicalDarkIntervals: [{ start, end }], darkIntervals: [{ start, end }],
  rows: [row(start, end)], moonHorizonIntervals: [{ start, end, aboveHorizon: false }], moonEvents: [],
  windows: [], darkerWindows: [], alternatives: [], bestWindow: null, coverage: 'complete', moonIllumination: null })
beforeEach(() => {
  vi.mocked(fetchSkyCatalog).mockResolvedValue(payload())
  vi.spyOn(sky, 'buildNightHighlights').mockImplementation((_location, item) => ({ nightDate: item.date, status: 'ready', items: [], meteorCoverage: 'covered', warnings: [] }))
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.resetAllMocks() })

describe('automatic highlights hook', () => {
  it('refreshes hourly only while visible and removes timers and listeners when disabled or unmounted', async () => {
    vi.useFakeTimers()
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    const { rerender, unmount } = renderHook(({ site }) => useNightHighlights([night()], site), {
      initialProps: { site: location as Location | null },
    })
    await act(async () => {})
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(59 * 60_000) })
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000) })
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(2)
    visibility.mockReturnValue('hidden')
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
      await vi.advanceTimersByTimeAsync(60 * 60_000)
    })
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(2)
    visibility.mockReturnValue('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(3)
    rerender({ site: null })
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
      await vi.advanceTimersByTimeAsync(2 * 60 * 60_000)
    })
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(3)
    rerender({ site: location })
    await act(async () => {})
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(4)
    unmount()
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(2 * 60 * 60_000)
    expect(fetchSkyCatalog).toHaveBeenCalledTimes(4)
  })

  it('loads only with a selected location and retains honest initial failure state', async () => {
    vi.mocked(fetchSkyCatalog).mockRejectedValue(new Error('offline'))
    const { result, rerender } = renderHook(({ site }) => useNightHighlights([night()], site), { initialProps: { site: null as Location | null } })
    expect(fetchSkyCatalog).not.toHaveBeenCalled()
    expect(result.current.loading).toBe(false)
    rerender({ site: location })
    await waitFor(() => expect(result.current.sourceFailed).toBe(true))
    expect(result.current.loading).toBe(false)
    expect(result.current.sources).toEqual([])
  })

  it('coalesces clock splits but recalculates changed green, Moon-below, catalog, and location inputs', async () => {
    const original = night()
    const { rerender } = renderHook(({ nights, site, refresh }) => useNightHighlights(nights, site, refresh), {
      initialProps: { nights: [original], site: location, refresh: 1 },
    })
    await waitFor(() => expect(sky.buildNightHighlights).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), expect.objectContaining({ version: 'v1' }), expect.anything()))
    const settled = vi.mocked(sky.buildNightHighlights).mock.calls.length
    const middle = start + 3600000
    rerender({ nights: [{ ...original, rows: [row(start, middle), row(middle, end)], darkIntervals: [{ start: middle, end }],
      moonHorizonIntervals: [{ start, end: middle, aboveHorizon: false }, { start: middle, end, aboveHorizon: false }] }], site: { ...location }, refresh: 1 })
    expect(sky.buildNightHighlights).toHaveBeenCalledTimes(settled)
    rerender({ nights: [{ ...original, rows: [row(start, middle), row(middle, end, 11)] }], site: location, refresh: 1 })
    expect(sky.buildNightHighlights).toHaveBeenCalledTimes(settled + 1)
    expect(vi.mocked(sky.buildNightHighlights).mock.lastCall?.[3]?.green).toEqual([{ start, end: middle }])
    rerender({ nights: [{ ...original, moonHorizonIntervals: [{ start, end, aboveHorizon: null }] }], site: location, refresh: 1 })
    expect(vi.mocked(sky.buildNightHighlights).mock.lastCall?.[3]?.moonless).toEqual([])
    vi.mocked(fetchSkyCatalog).mockResolvedValueOnce(payload('v2'))
    rerender({ nights: [original], site: location, refresh: 2 })
    await waitFor(() => expect(vi.mocked(sky.buildNightHighlights).mock.lastCall?.[2].version).toBe('v2'))
    const refreshed = vi.mocked(sky.buildNightHighlights).mock.calls.length
    rerender({ nights: [original], site: { ...location, latitude: 44 }, refresh: 2 })
    expect(sky.buildNightHighlights).toHaveBeenCalledTimes(refreshed + 1)
  })

  it('does not treat missing, negative, nonfinite, cloudy, or daylight weather as green', async () => {
    const original = night()
    original.rows = [null, -1, -Infinity, Infinity, NaN, 10.01].map((value, index) => row(start + index * 1000, start + (index + 1) * 1000, value))
    original.rows.push({ ...row(start + 6000, end), isDark: false })
    original.rows.push(row(end, end))
    const { result, rerender } = renderHook(({ input }) => useNightHighlights([input], location), { initialProps: { input: original } })
    await waitFor(() => expect(result.current.sources).toHaveLength(1))
    expect(sky.buildNightHighlights).not.toHaveBeenCalled()
    expect(result.current.nights).toEqual([])
    rerender({ input: night() })
    expect(result.current.nights).toHaveLength(1)
    rerender({ input: original })
    expect(result.current.nights).toEqual([])
  })

  it('retains last accepted data after refresh failure and ignores an obsolete response', async () => {
    const { result, rerender } = renderHook(({ refresh }) => useNightHighlights([night()], location, refresh), { initialProps: { refresh: 1 } })
    await waitFor(() => expect(result.current.sources).toHaveLength(1))
    let finish!: (value: CatalogResponse) => void
    vi.mocked(fetchSkyCatalog).mockImplementationOnce(() => new Promise(resolve => { finish = resolve })).mockRejectedValueOnce(new Error('offline'))
    rerender({ refresh: 2 })
    rerender({ refresh: 3 })
    await waitFor(() => expect(result.current.sourceFailed).toBe(true))
    expect(result.current.sources[0].fetchedAt).toBe(start)
    await act(async () => finish(payload('obsolete')))
    expect(vi.mocked(sky.buildNightHighlights).mock.lastCall?.[2].version).toBe('v1')
    expect(result.current.sourceFailed).toBe(true)
  })
})
