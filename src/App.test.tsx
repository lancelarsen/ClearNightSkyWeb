// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { StrictMode } from 'react';
import { fetchForecast, resolveCoordinates, searchLocations } from './services/providers';
import { buildForecast } from './domain/recommendations';
import * as sky from './domain/night-highlights';
import type { Forecast, ForecastOutlook, Location, Night, ViewingWindow } from './domain/types';

vi.mock('./services/providers');
vi.mock('./domain/recommendations');
// jsdom exposes the dialog element but leaves native modal methods unimplemented.
Object.defineProperties(HTMLDialogElement.prototype, {
  showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
  close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
});
const milwaukee: Location = { id: 'mke', name: 'Milwaukee, Wisconsin', latitude: 43, longitude: -88, timeZone: 'America/Chicago' };
const madison: Location = { ...milwaukee, id: 'mad', name: 'Madison, Wisconsin' };
const now = Date.parse('2026-12-01T18:00:00Z');
const forecast = (location = milwaukee): Forecast => ({ location, intervals: [], source: 'NWS', fetchedAt: now, issuedAt: now - 3600000 });
function outlook(kind: ViewingWindow['kind'] = 'good'): ForecastOutlook {
  const start = Date.parse('2026-12-02T02:00:00Z');
  const window: ViewingWindow = { start, end: start + (kind === 'shorter' ? 3600000 : 7200000), nightDate: '2026-12-01', durationMinutes: kind === 'shorter' ? 60 : 120, meanCloudCover: kind === 'less-clear' ? 40 : 10, moonlightPenalty: 0, score: 10, kind };
  const nights: Night[] = Array.from({ length: 7 }, (_, i) => {
    const rowStart = start + i * 86400000;
    const dark = { start: rowStart - 118 * 60000, end: rowStart + 578 * 60000 };
    return {
      date: `2026-12-0${i + 1}`, start: rowStart - 8 * 3600000, end: rowStart + 16 * 3600000,
      darkness: 'normal', darkIntervals: [dark],
      rows: [{ start: rowStart, end: rowStart + 3600000, cloudCover: 10, temperatureC: 0, windSpeedKmh: 5,
        precipitationProbability: 0, isDark: true, isDarker: true, moonAltitude: -5, moonIllumination: .2 }],
      moonHorizonIntervals: [{ ...dark, aboveHorizon: false }], moonEvents: [],
      windows: i === 0 && kind === 'good' ? [window] : [], darkerWindows: i === 0 && kind === 'good' ? [window] : [],
      bestWindow: i === 0 && kind === 'good' ? window : null,
      alternatives: i === 0 && kind !== 'good' ? [window] : [], coverage: 'partial', moonIllumination: .2,
    };
  });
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
  it('shows sky targets and showers only on nights with green cloud cover during darkness', async () => {
    const mixed = outlook();
    mixed.nights[1].rows[0].cloudCover = 11;
    mixed.nights[2].rows[0].cloudCover = null;
    mixed.nights[3].rows[0].isDark = false;
    vi.mocked(buildForecast).mockReturnValue(mixed);
    vi.spyOn(sky, 'buildNightHighlights').mockImplementation((_location, night) => {
      const common = { summary: 'Visible tonight.', sources: [{ label: 'NASA', url: 'https://science.nasa.gov/' }],
        windows: night.darkIntervals, bestTime: null, maxAltitudeDegrees: 50 };
      return { nightDate: night.date, status: 'ready', meteorCoverage: 'covered', warnings: [], items: [
        { ...common, id: 'target-' + night.date, kind: 'deep-sky', targetKind: 'galaxy', title: 'Galaxy' },
        { ...common, id: 'shower-' + night.date, kind: 'meteor-shower', title: 'Shower', activity: night.darkIntervals[0],
          peak: night.darkIntervals[0], peakPrecision: 'day', peakStatus: 'outside-darkness', visibility: 'usable' },
      ] };
    });
    const { container } = render(<App />);
    await choose();
    await screen.findByRole('region', { name: 'Sky Highlights for 2026-12-01' });
    const cards = container.querySelectorAll('.forecast-night');
    expect(Array.from(cards, card => card.querySelectorAll('.night-highlight-title').length)).toEqual([2, 0, 0, 0, 2, 2, 2]);
    for (const index of [1, 2, 3]) expect(cards[index].querySelector('.forecast-night-highlights')).toBeNull();
  });

  it('moves shared highlights below Best Time while keeping a one-day event in its own card', async () => {
    vi.spyOn(sky, 'buildNightHighlights').mockImplementation((_location, night) => {
      const item: sky.NightHighlight = { id: 'shared-target', kind: 'deep-sky', targetKind: 'galaxy', title: 'Shared Galaxy',
        summary: 'An imaging candidate.', sources: [{ label: 'NASA', url: 'https://science.nasa.gov/' }],
        windows: night.darkIntervals, bestTime: null, maxAltitudeDegrees: 50 };
      return { nightDate: night.date, status: 'ready', meteorCoverage: 'covered', warnings: [],
        items: night.date === '2026-12-02' ? [item, { ...item, id: 'unique-target', title: 'One-Day Target' }] : [item] };
    });
    const { container } = render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    const disclosure = container.querySelector<HTMLDetailsElement>('.shared-highlights')!;
    expect(disclosure.open).toBe(false);
    expect(container.querySelector('.compact-recommendation')?.nextElementSibling).toBe(disclosure);
    expect(disclosure.querySelectorAll('.night-highlight-title')).toHaveLength(1);
    expect(container.querySelector('.forecast-section')?.textContent).not.toContain('Shared Galaxy');
    expect(within(screen.getByRole('region', { name: 'Sky Highlights for 2026-12-02' })).getByRole('link', { name: /One-Day Target/ })).toBeTruthy();
    await user.click(disclosure.querySelector('summary')!);
    expect(disclosure.open).toBe(true);
    expect(within(disclosure).getByRole('link', { name: /Shared Galaxy/ })).toBeTruthy();
    expect(within(disclosure).getAllByRole('rowheader').map(heading => heading.textContent)).toEqual([
      'Tue, Dec 1', 'Wed, Dec 2', 'Thu, Dec 3', 'Fri, Dec 4', 'Sat, Dec 5', 'Sun, Dec 6', 'Mon, Dec 7',
    ]);
    expect(within(disclosure).getAllByText('6:02 PM – 5:38 AM')).toHaveLength(7);
    await user.click(screen.getByRole('button', { name: 'Search Locations' }));
    expect(container.querySelector('.shared-highlights')).toBeNull();
  });

  it('shows forecast sources and timestamps in Settings and restores focus on close', async () => {
    render(<App />); const user = await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    const settings = screen.getByRole('button', { name: 'Settings' });
    expect(screen.queryByRole('link', { name: 'National Weather Service' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Forecast Information' })).toBeNull();

    await user.click(settings);
    const panel = screen.getByRole('dialog', { name: 'Settings' });
    expect(within(panel).getByText('Fetched').nextElementSibling?.querySelector('time')?.dateTime).toBe(new Date(now).toISOString());
    expect(within(panel).getByText('Issued').nextElementSibling?.querySelector('time')?.dateTime).toBe(new Date(now - 3600000).toISOString());
    expect(within(panel).queryByRole('heading', { name: 'Time Zone' })).toBeNull();
    expect(within(panel).queryByText('Observing Time Zone')).toBeNull();
    expect(within(panel).queryByText('Device Time Zone')).toBeNull();
    expect(within(panel).getByText('Fetched').nextElementSibling?.textContent).toContain('12:00 PM CST');
    expect(within(panel).getByText('Issued').nextElementSibling?.textContent).toContain('11:00 AM CST');
    expect(within(panel).getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([
      'https://www.weather.gov/', 'https://open-meteo.com/', 'https://www.geonames.org/',
      'https://www.imo.net/calendar/', 'https://github.com/mattiaverga/OpenNGC',
      'https://creativecommons.org/licenses/by-sa/4.0/', '/OpenNGC-license.txt', 'https://github.com/cosinekitty/astronomy',
      'https://vaonis.com/blogs/travel-journal/a-comprehensive-guide-to-using-plan-my-night',
      'https://vaonis.com/blogs/travel-journal/december-2026-smart-telescope-observing-guide',
      'https://github.com/lancelarsen/ClearNightSkyWeb',
    ]);

    fireEvent(panel, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(settings));
    expect(screen.getByRole('link', { name: 'www.LanceLarsen.com' }).getAttribute('href')).toBe('https://www.LanceLarsen.com/');
  });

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

  it('shows one calculated lunar phase per night and keeps the five tracks free of weather icons', async () => {
    const result = outlook();
    const instant = Date.parse('2024-05-01T11:27:00Z');
    const night = result.nights[0];
    night.start = instant - 1800000; night.end = instant + 1800000;
    night.rows[0] = { ...night.rows[0], start: night.start, end: night.end, cloudCover: 90 };
    night.darkIntervals = [{ start: night.start, end: night.end }];
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    const card = screen.getAllByRole('article')[0];
    const summaryPhase = within(card).getByRole('img', { name: 'Last Quarter, 50% illuminated' });
    expect(summaryPhase.querySelector('path')?.getAttribute('transform')).toBe('translate(24 0) scale(-1 1)');
    expect(screen.getAllByRole('img', { name: /illuminated|Moon phase unavailable/ })).toHaveLength(7);
    for (const group of within(card).getAllByRole('group')) expect(within(group).queryByRole('img')).toBeNull();
    expect(card.querySelector('img.weather-icon')).toBeNull();
    expect(card.querySelector('[aria-label^="Cloud: 90%"]')).toBeTruthy();
  });

  it('keeps the compact brand and removes explanatory forecast copy', async () => {
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(screen.getByRole('link', { name: 'Clear Night Sky Home' }).textContent).toBe('Clear Night Sky');
    for (const text of [/Your Stargazing Outlook/, /Seven-Night Forecast/, /Tap a night to explore/, /How We Choose a Good Night/, /Better for faint stars/, /Next Morning/, /After Midnight/]) {
      expect(screen.queryByText(text)).toBeNull();
    }
    expect(screen.getAllByText('Partial Forecast')).toHaveLength(7);
  });

  it('shows known readings without filling missing weather data with clear conditions', async () => {
    const result = outlook('less-clear');
    const row = result.nights[0].rows[0];
    result.nights[0].rows = [{ ...row, cloudCover: 90 }];
    result.nights[1].rows = [{ ...result.nights[1].rows[0], cloudCover: null }];
    result.nights[1].coverage = 'missing';
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'No Excellent Viewing Windows This Week' });
    const cloudy = screen.getByRole('group', { name: 'Cloud for Tue, Dec 1' });
    expect(cloudy.querySelector('[aria-label^="Cloud: 90%"]')).toBeTruthy();
    expect(cloudy.querySelector('[aria-label^="Cloud: Unavailable"]')).toBeTruthy();
    const missing = screen.getByRole('article', { name: 'Wed, Dec 2' });
    expect(within(missing).getByText('Forecast Not Yet Available')).toBeTruthy();
    expect(within(missing).getByRole('group', { name: 'Cloud for Wed, Dec 2' }).querySelector('.cloud-clear')).toBeNull();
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
    const recommendation = screen.getByRole('region', { name: 'Best Time to Stargaze' });
    expect(within(recommendation).getByText('Tuesday, Dec 1')).toBeTruthy();
    expect(recommendation.textContent).not.toContain('Dec 2');
    const row = screen.getByRole('article', { name: 'Tue, Dec 1' });
    const dateHeading = within(row).getByRole('heading');
    expect(within(dateHeading).getByText('Tue')).toBeTruthy();
    expect(within(dateHeading).getByText('Dec 1')).toBeTruthy();
    expect(within(recommendation).getByText(/^2\s*AM – 4\s*AM$/)).toBeTruthy();
    expect(row.textContent).not.toContain('(Dec');
  });

  it('requires candidate confirmation and then exposes all seven nights and five tracks', async () => {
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
    const rows = screen.getAllByRole('article');
    expect(rows).toHaveLength(7);
    expect(screen.getByRole('region', { name: /Hourly forecast/ }).tabIndex).toBe(0);
    for (const row of rows) {
      expect(within(row).getAllByRole('group')).toHaveLength(5);
      expect(within(row).queryByRole('button')).toBeNull();
    }
    expect(screen.getAllByText('Partial Forecast')).toHaveLength(7);
    expect(within(rows[0]).getByText('20%')).toBeTruthy();
    expect(within(rows[0]).queryByText('Best')).toBeNull();
  });

  it('shows the ranked nights in the recommendation without badges in the forecast rows', async () => {
    const result = outlook();
    const next = { ...result.bestWindow!, nightDate: result.nights[1].date,
      start: result.bestWindow!.start + 86400000, end: result.bestWindow!.end + 86400000 };
    result.nights[1].bestWindow = next;
    result.nights[1].windows = [next];
    result.goodNights.push(result.nights[1]);
    vi.mocked(buildForecast).mockReturnValue(result);
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    const recommendations = within(screen.getByRole('region', { name: 'Best Time to Stargaze' })).getAllByRole('listitem');
    expect(recommendations).toHaveLength(2);
    expect(recommendations[0].textContent).toContain('Tuesday, Dec 1 @ ');
    expect(recommendations[1].textContent).toContain('Wednesday, Dec 2 @ ');
    expect(within(screen.getByRole('article', { name: 'Tue, Dec 1' })).queryByText('Best')).toBeNull();
    const otherGoodNight = screen.getByRole('article', { name: 'Wed, Dec 2' });
    expect(within(otherGoodNight).queryByText('Good')).toBeNull();
    expect(otherGoodNight.querySelector('.forecast-recommendation')).toBeNull();
    expect(within(screen.getByRole('article', { name: 'Thu, Dec 3' })).queryByText('Good')).toBeNull();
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

  it.each([['shorter', 'Shorter Clear Window'], ['less-clear', 'Less-Clear Window']] as const)('skips %s alternatives when no nights qualify', async (kind, label) => {
    vi.mocked(buildForecast).mockReturnValue(outlook(kind));
    render(<App />); await choose();
    await screen.findByRole('heading', { name: 'No Excellent Viewing Windows This Week' });
    expect(screen.queryByText(label)).toBeNull();
    expect(screen.getByText(/10% cloud cover or less/)).toBeTruthy();
    const card = screen.getByRole('article', { name: 'Tue, Dec 1' });
    expect(within(card).queryByText(kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Alternative')).toBeNull();
    expect(within(card).queryByText('Good', { exact: true })).toBeNull();
    expect(within(card).queryByText('Best', { exact: true })).toBeNull();
  });
});

describe('Device Preferences', () => {
  it('restores the recent location after remount even when no favorites were saved', async () => {
    const mounted = render(<App />); await choose();
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    mounted.unmount();
    vi.mocked(fetchForecast).mockClear();
    render(<App />);
    await screen.findByRole('heading', { name: 'Best Time to Stargaze' });
    expect(fetchForecast).toHaveBeenCalledWith(milwaukee, expect.any(AbortSignal));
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
    expect(screen.queryByRole('button', { name: 'Clear Saved Locations' })).toBeNull();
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
