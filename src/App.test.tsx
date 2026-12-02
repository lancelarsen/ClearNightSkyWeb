// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { StrictMode } from 'react';
import { fetchForecast, resolveCoordinates, searchLocations } from './services/providers';
import { buildForecast } from './domain/recommendations';
import type { Forecast, ForecastOutlook, Location, Night, ViewingWindow } from './domain/types';

vi.mock('./services/providers');
vi.mock('./domain/recommendations');
const milwaukee: Location = { id: 'mke', name: 'Milwaukee, Wisconsin', latitude: 43, longitude: -88, timeZone: 'America/Chicago' };
const madison: Location = { ...milwaukee, id: 'mad', name: 'Madison, Wisconsin' };
const now = Date.parse('2026-12-01T18:00:00Z');
const forecast = (location = milwaukee): Forecast => ({ location, intervals: [], source: 'NWS', fetchedAt: now, issuedAt: now - 3600000 });
function outlook(kind: ViewingWindow['kind'] = 'good'): ForecastOutlook {
  const start = Date.parse('2026-12-02T02:00:00Z');
  const window: ViewingWindow = { start, end: start + 7200000, nightDate: '2026-12-01', durationMinutes: kind === 'shorter' ? 60 : 120, meanCloudCover: kind === 'less-clear' ? 40 : 10, moonlightPenalty: 0, score: 10, kind };
  const nights: Night[] = Array.from({ length: 7 }, (_, i) => ({ date: `2026-12-0${i + 1}`, start: start + i * 86400000, end: start + (i + 1) * 86400000, darkness: 'normal', darkIntervals: [], rows: [{ start: start + i * 86400000, end: start + i * 86400000 + 3600000, cloudCover: 10, temperatureC: 0, windSpeedKmh: 5, isDark: true, isDarker: true, moonAltitude: -5, moonIllumination: .2 }], windows: i === 0 && kind === 'good' ? [window] : [], darkerWindows: i === 0 && kind === 'good' ? [window] : [], bestWindow: i === 0 && kind === 'good' ? window : null, alternatives: i === 0 && kind !== 'good' ? [window] : [], coverage: 'partial', moonIllumination: .2 }));
  return { nights, bestWindow: kind === 'good' ? window : null, goodNights: kind === 'good' ? [nights[0]] : [], alternatives: kind === 'good' ? [] : [window] };
}
async function choose(name = milwaukee.name) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Search Locations' }));
  await user.type(screen.getByRole('textbox', { name: 'City, State or ZIP' }), 'Wisconsin');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: new RegExp(name) }));
  return user;
}
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(Date, 'now').mockReturnValue(now);
  vi.mocked(searchLocations).mockResolvedValue([milwaukee, madison]);
  vi.mocked(resolveCoordinates).mockResolvedValue(milwaukee);
  vi.mocked(fetchForecast).mockImplementation(async location => forecast(location));
  vi.mocked(buildForecast).mockReturnValue(outlook());
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.resetAllMocks(); });

describe('Location and Forecast Interactions', () => {
  it.each(['search', 'favorites'])('restores remembered %s location without requesting GPS', async locationMode => {
    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
    localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ locationMode, recent: milwaukee, favorites: [milwaukee], searchQuery: 'Milwaukee', redMode: false }));
    render(<App />);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(fetchForecast).toHaveBeenCalledWith(milwaukee, expect.any(AbortSignal));
  });

  it('selects a single search match and clears forecast and favorite availability on search mode', async () => {
    vi.mocked(searchLocations).mockResolvedValue([milwaukee]);
    render(<App />); const user = userEvent.setup();
    expect((screen.getByRole('button', { name: 'Save current location to favorites' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await user.type(screen.getByRole('textbox'), '53703');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(screen.queryByText('Choose Your Observing Location')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Save current location to favorites' }));
    await user.click(screen.getByRole('button', { name: 'Remove current location from favorites' }));
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    expect(screen.queryByRole('heading', { name: 'Best Time to Stargaze' })).toBeNull();
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('button', { name: 'Save current location to favorites' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('accepts the current GPS callback under StrictMode and ignores the obsolete generation', async () => {
    const callbacks: PositionCallback[] = [];
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (success: PositionCallback) => callbacks.push(success) } });
    render(<StrictMode><App /></StrictMode>);
    expect(callbacks.length).toBeGreaterThan(1);
    const position = { coords: { latitude: 43, longitude: -88 } } as GeolocationPosition;
    await act(async () => { callbacks[0](position); });
    expect(resolveCoordinates).not.toHaveBeenCalled();
    await act(async () => { callbacks.at(-1)!(position); });
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(resolveCoordinates).toHaveBeenCalledTimes(1);
  });

  it('ignores delayed coordinate resolution after switching to search', async () => {
    let resolve!: (location: Location) => void;
    vi.mocked(resolveCoordinates).mockReturnValue(new Promise(done => { resolve = done; }));
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (success: PositionCallback) => success({ coords: { latitude: 43, longitude: -88 } } as GeolocationPosition) } });
    render(<App />); const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await act(async () => resolve(milwaukee));
    expect(fetchForecast).not.toHaveBeenCalled();
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
  });

  it('ignores an old search response after switching to favorites', async () => {
    let resolve!: (locations: Location[]) => void;
    vi.mocked(searchLocations).mockReturnValue(new Promise(done => { resolve = done; }));
    render(<App />); const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await user.type(screen.getByRole('textbox'), 'Madison');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(screen.getByRole('button', { name: 'Favorite Locations' }));
    await act(async () => resolve([madison]));
    expect(fetchForecast).not.toHaveBeenCalled();
    expect(screen.getByText('No Saved Locations')).toBeTruthy();
  });

  it('does not restore an old forecast after search mode clears the location', async () => {
    let resolve!: (value: Forecast) => void;
    vi.mocked(fetchForecast).mockReturnValue(new Promise(done => { resolve = done; }));
    render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Looking for Clear Skies' });
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await act(async () => resolve(forecast()));
    expect(screen.queryByRole('heading', { name: 'Best Time to Stargaze' })).toBeNull();
    expect(screen.getByRole('heading', { name: /Your Next Night/ })).toBeTruthy();
  });

  it('closes the favorite chooser and can reselect the same favorite while its forecast is pending', async () => {
    let resolve!: (value: Forecast) => void;
    vi.mocked(fetchForecast).mockImplementation(() => new Promise(done => { resolve = done; }));
    localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ locationMode: 'favorites', recent: null, favorites: [milwaukee], redMode: false }));
    render(<App />); const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Favorite Locations' }));
    await user.click(screen.getByRole('button', { name: milwaukee.name }));
    expect(screen.queryByRole('button', { name: milwaukee.name })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Favorite Locations' }));
    await user.click(screen.getByRole('button', { name: milwaukee.name }));
    await act(async () => resolve(forecast()));
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
  });

  it('shows the calculated lunar phase only in the night header, keeping hourly weather', async () => {
    const result = outlook();
    const instant = Date.parse('2024-05-01T11:27:00Z');
    const night = result.nights[0];
    night.start = instant - 1800000; night.end = instant + 1800000;
    night.rows[0] = { ...night.rows[0], start: night.start, end: night.end, cloudCover: 90 };
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    const summary = screen.getByRole('button', { expanded: true });
    const summaryPhase = within(summary).getByRole('img', { name: 'Last Quarter, 50% illuminated' });
    expect(summaryPhase.querySelector('path')?.getAttribute('transform')).toBe('translate(24 0) scale(-1 1)');
    expect(summary.querySelector('img.weather-icon')?.getAttribute('src')).toBe('/icons/weather/clear.webp');
    expect(screen.getAllByRole('img', { name: /illuminated|Moon phase unavailable/ })).toHaveLength(7);
    const hours = screen.getByRole('region', { name: /Hourly conditions/ });
    expect(within(hours).queryByRole('img', { name: /illuminated|Moon phase unavailable/ })).toBeNull();
    expect(hours.querySelector('.hour-icons img')?.getAttribute('src')).toBe('/icons/weather/overcast.webp');
  });

  it('keeps the compact brand and removes explanatory forecast copy', async () => {
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(screen.getByRole('link', { name: 'Clear Night Sky Home' }).textContent).toBe('Clear Night Sky');
    for (const text of [/Your Stargazing Outlook/, /Seven-Night Forecast/, /Tap a night to explore/, /How We Choose a Good Night/, /Better for faint stars/, /Next Morning/, /After Midnight/]) {
      expect(screen.queryByText(text)).toBeNull();
    }
    expect(screen.getByText('Partial Forecast')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'National Weather Service' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeTruthy();
  });

  it('weights night conditions by known duration and keeps missing data unknown', async () => {
    const result = outlook('less-clear');
    const row = result.nights[0].rows[0];
    result.nights[0].rows = [
      { ...row, cloudCover: 0, end: row.start + 3600000 },
      { ...row, cloudCover: 100, start: row.start + 3600000, end: row.start + 36000000 },
      { ...row, cloudCover: null, start: row.start + 36000000, end: row.start + 72000000 },
    ];
    result.nights[1].rows = [{ ...result.nights[1].rows[0], cloudCover: null }];
    result.nights[1].coverage = 'missing';
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'No Good Nights Forecast' });
    const cloudy = screen.getByRole('button', { name: /Tue, Dec 1/ });
    expect(cloudy.textContent).toContain('Overcast');
    expect(cloudy.textContent).not.toMatch(/Partly Cloudy|Mostly Cloudy/);
    expect(screen.getByRole('button', { name: /Wed, Dec 2/ }).textContent).toContain('Not Available');
  });

  it('keeps the night date while showing time-only after-midnight windows', async () => {
    const result = outlook();
    // 08:00 UTC is 2 AM on December 2 in the observing location,
    // still belonging to the December 1 observing night.
    result.bestWindow!.start = Date.parse('2026-12-02T08:00:00Z');
    result.bestWindow!.end = Date.parse('2026-12-02T10:00:00Z');
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(screen.getByText('Tuesday, Dec 1')).toBeTruthy();
    expect(screen.queryByText('Dec 2')).toBeNull();
    const row = screen.getByRole('button', { expanded: true });
    expect(row.textContent).toContain('Tue, Dec 1');
    expect(row.textContent).toMatch(/2\s*AM – 4\s*AM/);
    expect(row.textContent).not.toContain('(Dec');
  });

  it('requires candidate confirmation and expands hourly conditions inline', async () => {
    const user = userEvent.setup(); render(<App />);
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await user.type(screen.getByRole('textbox'), 'Milwaukee, WI');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    const candidate = await screen.findByRole('button', { name: /Milwaukee, Wisconsin/ });
    expect(fetchForecast).not.toHaveBeenCalled();
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    await user.click(candidate);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(fetchForecast).toHaveBeenCalledWith(milwaukee, expect.any(AbortSignal));
    const rows = screen.getAllByRole('button', { expanded: true });
    expect(rows).toHaveLength(1);
    expect(screen.getByRole('region', { name: /Hourly conditions/ })).toBeTruthy();
    await user.click(rows[0]);
    expect(screen.queryByRole('region', { name: /Hourly conditions/ })).toBeNull();
    await user.click(rows[0]);
    expect(screen.getByText('Partial Forecast')).toBeTruthy();
    expect(screen.getByText('Darker Hours')).toBeTruthy();
  });

  it('automatically selects fresh geolocation without candidate confirmation', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => success({ coords: { latitude: 43, longitude: -88 } } as GeolocationPosition));
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
    render(<App />);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(resolveCoordinates).toHaveBeenCalledWith(43, -88);
    expect(fetchForecast).toHaveBeenCalledWith(milwaukee, expect.any(AbortSignal));
    expect(screen.queryByText('Choose Your Observing Location')).toBeNull();
  });

  it.each([[1, /permission was denied/], [2, /could not find your location/]])('preserves search after geolocation error %s', async (code, errorText) => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (_: PositionCallback, fail: PositionErrorCallback) => fail({ code } as GeolocationPositionError) } });
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toMatch(errorText);
    await choose(); await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
  });

  it('preserves search when geolocation is unsupported', async () => {
    render(<App />);
    expect(screen.getByRole('alert').textContent).toMatch(/unavailable in this browser/);
    await choose(); await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
  });

  it('explains a coordinate lookup failure and preserves manual search', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (success: PositionCallback) => success({ coords: { latitude: 43, longitude: -88 } } as GeolocationPosition) } });
    vi.mocked(resolveCoordinates).mockRejectedValueOnce(new Error('Outside NWS coverage'));
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/Outside NWS coverage.*search by city or ZIP/);
    await choose(); await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
  });

  it('explains an empty search and clears its query and message', async () => {
    vi.mocked(searchLocations).mockResolvedValueOnce([]);
    render(<App />); const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await user.type(screen.getByRole('textbox'), '00000');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByText(/No US locations found/);
    expect(fetchForecast).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
    expect(screen.queryByText(/No US locations found/)).toBeNull();
  });

  it('shows lookup failure and permits another search', async () => {
    vi.mocked(searchLocations).mockRejectedValueOnce(new Error('Lookup unavailable'));
    render(<App />); const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await user.type(screen.getByRole('textbox'), 'Milwaukee');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Lookup unavailable');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByRole('button', { name: /Milwaukee, Wisconsin/ })).toBeTruthy();
  });

  it('shows loading, failed initial fetch, and a successful retry', async () => {
    let reject!: (reason: Error) => void;
    vi.mocked(fetchForecast).mockImplementationOnce(() => new Promise((_, fail) => { reject = fail; }));
    render(<App />); const user = await choose();
    expect(await screen.findByRole('heading', { name: 'Looking for Clear Skies' })).toBeTruthy();
    reject(new Error('NWS temporarily unavailable'));
    await screen.findByText('Forecast Unavailable');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
  });

  it('keeps previous forecast visibly stale after a rejected refresh', async () => {
    render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    vi.mocked(fetchForecast).mockRejectedValueOnce(new Error('Connection lost'));
    await user.click(screen.getByRole('button', { name: 'Refresh forecast' }));
    await screen.findByText('Refresh Unavailable');
    expect(screen.getByRole('heading', { name: 'Best Time to Stargaze' })).toBeTruthy();
    expect(screen.getByText(/previously loaded forecast/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toMatch(/out of date/);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.queryByText('Refresh Unavailable')).toBeNull());
    expect(screen.queryByText(/out of date/)).toBeNull();
  });

  it.each([['shorter', 'Shorter Clear Window'], ['less-clear', 'Less-Clear Window']] as const)('labels %s alternatives without calling them good', async (kind, label) => {
    vi.mocked(buildForecast).mockReturnValue(outlook(kind));
    render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'No Good Nights Forecast' });
    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.queryByText('Other Good Nights')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Tue, Dec 1/ }));
    expect(screen.getByText(/Below good-night criteria/)).toBeTruthy();
    expect(screen.getByText(kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Alternative', { selector: '.alternative-note strong' })).toBeTruthy();
  });
});

describe('Device Preferences', () => {
  it('clears a persisted recent location even when no favorites were saved', async () => {
    const mounted = render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    mounted.unmount();
    render(<App />);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(screen.queryByText('Favorites', { exact: true })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Clear Saved Locations' }));
    expect(screen.queryByRole('button', { name: 'Clear Saved Locations' })).toBeNull();
    cleanup();
    vi.mocked(fetchForecast).mockClear();
    render(<App />);
    expect(screen.getByRole('heading', { name: /Your Next Night/ })).toBeTruthy();
    expect(fetchForecast).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Clear Saved Locations' })).toBeNull();
  });

  it('persists multiple favorites and red mode, then selects and removes a favorite after remount', async () => {
    const mounted = render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    await user.click(screen.getByRole('button', { name: 'Save current location to favorites' }));
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    await choose(madison.name);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    await user.click(screen.getByRole('button', { name: 'Save current location to favorites' }));
    await user.click(screen.getByRole('button', { name: 'Red Mode' }));
    mounted.unmount(); render(<App />);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(document.documentElement.dataset.theme).toBe('red');
    expect(screen.getByRole('button', { name: 'Red Mode' }).getAttribute('aria-pressed')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Favorite Locations' }));
    await user.click(screen.getByRole('button', { name: milwaukee.name }));
    await waitFor(() => expect(fetchForecast).toHaveBeenLastCalledWith(milwaukee, expect.any(AbortSignal)));
    await user.click(screen.getByRole('button', { name: 'Choose a Favorite Location' }));
    await user.click(screen.getByRole('button', { name: madison.name }));
    await user.click(screen.getByRole('button', { name: 'Remove current location from favorites' }));
    cleanup(); render(<App />);
    await user.click(screen.getByRole('button', { name: 'Choose a Favorite Location' }));
    expect(screen.queryByRole('button', { name: madison.name })).toBeNull();
    expect(screen.getByRole('button', { name: milwaukee.name })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Clear Saved Locations' }));
    cleanup(); render(<App />);
    expect(screen.queryByRole('button', { name: 'Clear Saved Locations' })).toBeNull();
    expect(screen.getByRole('heading', { name: /Your Next Night/ })).toBeTruthy();
  });

  it('keeps favorites usable for the visit when storage fails', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    await user.click(screen.getByRole('button', { name: 'Save current location to favorites' }));
    expect(screen.getByText(/last only for this visit/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Favorite Locations' }));
    expect(screen.getByRole('button', { name: milwaukee.name })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Red Mode' }));
    expect(document.documentElement.dataset.theme).toBe('red');
  });
});
