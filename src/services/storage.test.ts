// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest';
import { readPreferences, savePreferences } from './storage';

beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
const location = { id: 'madison', name: 'Madison, WI', latitude: 43.07, longitude: -89.4, timeZone: 'America/Chicago' };
test('saves multiple favorites, mode and recent location across readback', () => {
  const data = { favorites: [location, { ...location, id: 'other', name: 'Other' }], recent: location, redMode: true };
  expect(savePreferences(data)).toBe(true);
  expect(readPreferences().preferences).toEqual(data);
  savePreferences({ ...data, favorites: [] });
  expect(readPreferences().preferences.favorites).toEqual([]);
});
test('invalid and blocked storage does not crash the forecast', () => {
  localStorage.setItem('clearnightsky.preferences.v1', '{');
  expect(readPreferences().available).toBe(false);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(savePreferences({ favorites: [], recent: null, redMode: false })).toBe(false);
});
test('invalid locations are discarded before loading', () => {
  localStorage.setItem('clearnightsky.preferences.v1', JSON.stringify({ favorites: [{ ...location, timeZone: 'Invalid/Zone' }, { ...location, latitude: 200 }], recent: {} }));
  expect(readPreferences().preferences).toEqual({ favorites: [], recent: null, redMode: false });
});
