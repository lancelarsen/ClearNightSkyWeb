import type { Location } from '../domain/types';

const KEY = 'clearnightsky.preferences.v1';
export type LocationMode = 'geolocation' | 'search' | 'favorites';
export interface Preferences { favorites: Location[]; recent: Location | null; redMode: boolean; locationMode: LocationMode; searchQuery: string }
const defaults = (): Preferences => ({ favorites: [], recent: null, redMode: false, locationMode: 'geolocation', searchQuery: '' });

function isLocation(value: unknown): value is Location {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<Location>;
  if (typeof v.id !== 'string' || typeof v.name !== 'string' || typeof v.timeZone !== 'string' ||
    typeof v.latitude !== 'number' || !Number.isFinite(v.latitude) || Math.abs(v.latitude) > 90 ||
    typeof v.longitude !== 'number' || !Number.isFinite(v.longitude) || Math.abs(v.longitude) > 180) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: v.timeZone }); return true; } catch { return false; }
}

export function readPreferences(): { preferences: Preferences; available: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { preferences: defaults(), available: true };
    const data = JSON.parse(raw);
    return { preferences: {
      favorites: Array.isArray(data.favorites) ? data.favorites.filter(isLocation).slice(0, 20) : [],
      recent: isLocation(data.recent) ? data.recent : null,
      redMode: data.redMode === true,
      locationMode: data.locationMode === 'search' || data.locationMode === 'favorites' ? data.locationMode : 'geolocation',
      searchQuery: typeof data.searchQuery === 'string' ? data.searchQuery.slice(0, 100) : '',
    }, available: true };
  } catch { return { preferences: defaults(), available: false }; }
}

export function savePreferences(preferences: Preferences): boolean {
  try { localStorage.setItem(KEY, JSON.stringify({ ...preferences, searchQuery: preferences.searchQuery.slice(0, 100) })); return true; } catch { return false; }
}
