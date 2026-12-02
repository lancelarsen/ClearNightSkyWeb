// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest';
import { readPreferences, savePreferences, type Preferences } from './storage';

beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
const location = { id: 'madison', name: 'Madison, WI', latitude: 43.07, longitude: -89.4, timeZone: 'America/Chicago' };
test('saves multiple favorites, mode and recent location across readback', () => {
  const data: Preferences = { favorites: [location, { ...location, id: 'other', name: 'Other' }], recent: location, redMode: true, locationMode: 'search', searchQuery: '53703' };
  expect(savePreferences(data)).toBe(true);
  expect(readPreferences().preferences).toEqual(data);
  savePreferences({ ...data, favorites: [] });
  expect(readPreferences().preferences.favorites).toEqual([]);
});
test('invalid and blocked storage does not crash the forecast', () => {
  localStorage.setItem('clearnightsky.preferences.v1', '{');
  expect(readPreferences().available).toBe(false);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(savePreferences({ favorites: [], recent: null, redMode: false, locationMode: 'geolocation', searchQuery: '' })).toBe(false);
});
test('invalid locations are discarded before loading', () => {
  localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ favorites: [{ ...location, timeZone: 'Invalid/Zone' }, { ...location, latitude: 200 }], recent: {} }));
  expect(readPreferences().preferences).toEqual({ favorites: [], recent: null, redMode: false, locationMode: 'geolocation', searchQuery: '' });
});

test('fresh preferences default to geolocation without inventing a location', () => {
  expect(readPreferences()).toEqual({ available: true, preferences: { favorites: [], recent: null, redMode: false, locationMode: 'geolocation', searchQuery: '' } });
});

test('migrates legacy v1 preferences without losing saved locations or red mode', () => {
  localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ favorites: [location], recent: location, redMode: true }));
  expect(readPreferences().preferences).toEqual({ favorites: [location], recent: location, redMode: true, locationMode: 'geolocation', searchQuery: '' });
});

test.each(['geolocation', 'search', 'favorites'] as const)('retains the saved %s mode', locationMode => {
  const preferences = { favorites: [location], recent: location, redMode: false, locationMode, searchQuery: 'Madison, WI' };
  expect(savePreferences(preferences)).toBe(true);
  expect(readPreferences().preferences).toEqual(preferences);
});

test('defaults malformed modes and non-text queries, and bounds stored search text', () => {
  localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ locationMode: 'unknown', searchQuery: 53703, favorites: [location] }));
  const preferences = readPreferences().preferences;
  expect(preferences.locationMode).toBe('geolocation');
  expect(preferences.searchQuery).toBe('');
  expect(preferences.favorites).toEqual([location]);
  savePreferences({ ...preferences, searchQuery: 'x'.repeat(150) });
  expect(JSON.parse(localStorage.getItem('clearnightsky.preferences.v1')!).searchQuery).toHaveLength(100);
  localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ searchQuery: 'y'.repeat(150) }));
  expect(readPreferences().preferences.searchQuery).toHaveLength(100);
});

test('blocked reads leave usable session defaults', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(readPreferences()).toEqual({ available: false, preferences: { favorites: [], recent: null, redMode: false, locationMode: 'geolocation', searchQuery: '' } });
});
