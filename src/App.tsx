import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Download, List, LoaderCircle, LocateFixed, MapPin, Moon, RefreshCw, Search, Settings as SettingsIcon, Star } from 'lucide-react';
import type { Forecast, Location, ViewingWindow } from './domain/types';
import { buildForecast, GREEN_CLOUD_COVER_MAX } from './domain/recommendations';
import { ForecastTable } from './components/ForecastTable';
import { InstallGuidance, useAppInstall } from './components/InstallApp';
import { Settings } from './components/Settings';
import { SharedHighlights } from './components/SharedHighlights';
import { useNightHighlights } from './hooks/useNightHighlights';
import { fetchForecast, resolveCoordinates, searchLocations } from './services/providers';
import { readPreferences, savePreferences, type LocationMode } from './services/storage';

const time = (value: number, zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(value).replace(':00', '');
const day = (instant: number, zone: string, long = false) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: long ? 'long' : 'short', month: 'short', day: 'numeric' }).format(instant);
const windowText = (window: ViewingWindow, zone: string) => `${time(window.start, zone)} – ${time(window.end, zone)}`;
const duration = (minutes: number) => {
  const rounded = Math.round(minutes);
  return rounded % 60 === 0 ? `${rounded / 60} hours` : `${Math.floor(rounded / 60)}h ${rounded % 60}m`;
};
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.';

export default function App() {
  const [initial] = useState(readPreferences);
  const [preferences, setPreferences] = useState(initial.preferences);
  const [storageAvailable, setStorageAvailable] = useState(initial.available);
  const [location, setLocation] = useState<Location | null>(initial.preferences.locationMode === 'geolocation' ? null : initial.preferences.recent);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [query, setQuery] = useState(initial.preferences.searchQuery);
  const mode = preferences.locationMode;
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const forecastRequest = useRef<AbortController | null>(null);
  const [candidates, setCandidates] = useState<Location[]>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [forecastError, setForecastError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [clock, setClock] = useState(Date.now);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const { installed, prompting, requestInstall } = useAppInstall();
  const settingsOpener = useRef<HTMLButtonElement | null>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const settingsInstallButton = useRef<HTMLButtonElement>(null);
  const searchRequest = useRef<AbortController | null>(null);
  const locationAttempt = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { document.documentElement.dataset.theme = preferences.redMode ? 'red' : 'dark'; }, [preferences.redMode]);
  useEffect(() => { setStorageAvailable(savePreferences(preferences)); }, [preferences]);
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60_000); return () => clearInterval(timer); }, []);
  useEffect(() => () => { searchRequest.current?.abort(); locationAttempt.current++; }, []);
  useEffect(() => {
    if (!location) return;
    const controller = new AbortController(); forecastRequest.current = controller;
    setLoading(true); setForecastError('');
    fetchForecast(location, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      setForecast(data); setClock(Date.now());
    }).catch(error => { if (!controller.signal.aborted) setForecastError(message(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [location, refresh]);

  const outlook = useMemo(() => forecast ? buildForecast(forecast, clock) : null, [forecast, clock]);
  const highlights = useNightHighlights(outlook?.nights ?? [], forecast?.location ?? null, forecast?.fetchedAt);
  const zone = forecast?.location.timeZone ?? location?.timeZone ?? 'UTC';
  const recommendations = outlook?.goodNights.flatMap(night => night.bestWindow ? [{ night, window: night.bestWindow }] : []) ?? [];
  const noDarkness = outlook?.nights.every(night => night.darkness === 'none');
  const hasNightData = outlook?.nights.some(night => night.coverage !== 'missing');
  const recommendationTitle = recommendations.length ? 'Best Time to Stargaze'
    : noDarkness ? 'No Astronomical Darkness This Week'
      : hasNightData ? 'No Excellent Viewing Windows This Week' : 'Nighttime Forecast Unavailable';
  const activeLocation = forecast?.location ?? location;
  const isFavorite = !!location && preferences.favorites.some(item => item.id === location.id);
  const stale = !!forecast && clock - forecast.fetchedAt > 30 * 60_000;

  const selectLocation = useCallback((value: Location) => {
    locationAttempt.current++; searchRequest.current?.abort(); forecastRequest.current?.abort();
    setLocating(false); setSearching(false); setLocation({ ...value }); setForecast(null); setCandidates([]); setSearched(false); setSearchError('');
    setQuery(value.name); setFavoritesOpen(false);
    setPreferences(current => ({ ...current, recent: value, searchQuery: value.name }));
  }, []);

  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (query.trim().length < 2) { setSearchError('Enter a US city or ZIP code to search.'); return; }
    locationAttempt.current++; setLocating(false); searchRequest.current?.abort();
    const controller = new AbortController(); searchRequest.current = controller;
    setSearching(true); setSearchError(''); setCandidates([]); setSearched(false);
    try { const results = await searchLocations(query.trim(), controller.signal); if (!controller.signal.aborted) { if (results.length === 1) selectLocation(results[0]); else { setCandidates(results); setSearched(true); } } }
    catch (error) { if (!controller.signal.aborted) setSearchError(message(error)); }
    finally { if (!controller.signal.aborted) setSearching(false); }
  }

  const locateCurrentLocation = useCallback(() => {
    searchRequest.current?.abort(); setSearching(false); setCandidates([]); setSearched(false); setSearchError('');
    if (!navigator.geolocation) { setSearchError('Location is unavailable in this browser. Please search by city or ZIP.'); return; }
    const attempt = ++locationAttempt.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async position => {
      if (attempt !== locationAttempt.current) return;
      try {
        const result = await resolveCoordinates(position.coords.latitude, position.coords.longitude);
        if (attempt === locationAttempt.current) selectLocation(result);
      } catch (error) { if (attempt === locationAttempt.current) setSearchError(`${message(error)} You can also search by city or ZIP.`); }
      finally { if (attempt === locationAttempt.current) setLocating(false); }
    }, error => {
      if (attempt !== locationAttempt.current) return;
      setLocating(false);
      setSearchError(error.code === 1 ? 'Location permission was denied. Search by city or ZIP instead.' : 'We could not find your location. Search by city or ZIP, or try again.');
    }, { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 });
  }, [selectLocation]);

  useEffect(() => {
    if (initial.preferences.locationMode === 'geolocation') locateCurrentLocation();
  }, [initial.preferences.locationMode, locateCurrentLocation]);

  function switchMode(next: LocationMode) {
    locationAttempt.current++; searchRequest.current?.abort();
    if (next !== 'favorites') { forecastRequest.current?.abort(); setLoading(false); }
    setLocating(false); setSearching(false); setCandidates([]); setSearched(false); setSearchError(''); setForecastError('');
    setFavoritesOpen(next === 'favorites' ? !favoritesOpen : false);
    setPreferences(current => ({ ...current, locationMode: next, ...(next === 'search' ? { recent: null, searchQuery: '' } : {}) }));
    if (next === 'search' || next === 'geolocation') { setLocation(null); setForecast(null); }
    if (next === 'search') { setQuery(''); requestAnimationFrame(() => inputRef.current?.focus()); }
    if (next === 'geolocation') locateCurrentLocation();
  }

  function toggleFavorite() {
    if (!location) return;
    setPreferences(current => ({ ...current, favorites: isFavorite ? current.favorites.filter(item => item.id !== location.id) : [...current.favorites, activeLocation!].slice(-20) }));
  }

  function openSettings(opener: HTMLButtonElement, showGuide = false) {
    settingsOpener.current = opener;
    setShowInstallGuide(showGuide);
    setSettingsOpen(true);
  }

  function closeSettings() {
    setSettingsOpen(false);
    setShowInstallGuide(false);
    const opener = settingsOpener.current;
    requestAnimationFrame(() => (opener?.isConnected ? opener : settingsButton.current)?.focus());
  }

  const installAction = installed ? null : <>
    <button
      ref={settingsInstallButton}
      type="button"
      className="settings-install-action"
      disabled={prompting}
      aria-expanded={showInstallGuide}
      onClick={() => void requestInstall(() => setShowInstallGuide(show => !show))}
    >
      <Download size={18} aria-hidden="true" /> Add to Home Screen
    </button>
    {showInstallGuide && <InstallGuidance onDismiss={() => {
      setShowInstallGuide(false);
      settingsInstallButton.current?.focus();
    }} />}
  </>;

  return <div className="app-shell">
    <header className="app-header observatory-header">
      <a href="#" className="brand" aria-label="Clear Night Sky Home"><img className="brand-icon" src="/icons/app-96.png?v=telescope-7" width="40" height="40" alt="" /><span>Clear Night Sky</span></a>
      <div className="header-actions">
        {!installed && <button
          className="mode-toggle"
          type="button"
          aria-label="Add to Home Screen"
          title="Add to Home Screen"
          disabled={prompting}
          onClick={event => {
            const opener = event.currentTarget;
            void requestInstall(() => openSettings(opener, true));
          }}
        >
          <Download size={17} aria-hidden="true" />
        </button>}
        <button
          ref={settingsButton}
          className="mode-toggle"
          type="button"
          aria-label="Settings"
          aria-haspopup="dialog"
          aria-controls="settings-dialog"
          aria-expanded={settingsOpen}
          title="Settings"
          onClick={event => openSettings(event.currentTarget)}
        >
          <SettingsIcon size={17} aria-hidden="true" />
        </button>
        <button
          className="mode-toggle"
          type="button"
          aria-label="Red Mode"
          title="Red Mode"
          aria-pressed={preferences.redMode}
          onClick={() => setPreferences(current => ({ ...current, redMode: !current.redMode }))}
        >
          <Moon size={15} aria-hidden="true" />
        </button>
      </div>
      <section className="location-panel" aria-label="Choose an observing location">
        <form className="location-bar" onSubmit={search}>
          <div className="location-modes" aria-label="Location Mode">
            <button type="button" aria-label="Use My Location" title="Use My Location" aria-pressed={mode === 'geolocation'} onClick={() => switchMode('geolocation')}><LocateFixed size={18} className={locating ? 'spin' : ''} /></button>
            <button type="button" aria-label="Search Locations" title="Search Locations" aria-pressed={mode === 'search'} onClick={() => switchMode('search')}><Search size={18} /></button>
            <button type="button" aria-label="Favorite Locations" title="Favorite Locations" aria-pressed={mode === 'favorites'} aria-expanded={favoritesOpen} onClick={() => switchMode('favorites')}><List size={18} /></button>
          </div>
          {mode === 'search' ? <div className="location-search"><input ref={inputRef} aria-label="City, State or ZIP" value={query} onChange={event => { const value = event.target.value; setQuery(value); setPreferences(current => ({ ...current, searchQuery: value })); searchRequest.current?.abort(); setSearching(false); setCandidates([]); setSearched(false); }} placeholder="City or ZIP" autoComplete="off" maxLength={100} /><button type="submit" aria-label="Search" title="Search" disabled={searching}>{searching ? <LoaderCircle size={17} className="spin" /> : <Search size={17} />}</button></div> : <button className="location-name" type="button" title={activeLocation?.name} onClick={() => mode === 'favorites' ? setFavoritesOpen(open => !open) : locateCurrentLocation()} aria-label={mode === 'favorites' ? 'Choose a Favorite Location' : activeLocation?.name ?? 'Find My Location'}>{locating ? 'Locating…' : activeLocation?.name ?? (mode === 'favorites' ? 'Favorites' : 'My Location')}</button>}
          <button type="button" className={isFavorite ? 'location-save saved' : 'location-save'} disabled={!location} aria-label={isFavorite ? 'Remove current location from favorites' : 'Save current location to favorites'} aria-pressed={isFavorite} onClick={toggleFavorite}><Star size={19} fill={isFavorite ? 'currentColor' : 'none'} /></button>
        </form>
        <div aria-live="polite">{searchError && <p className="inline-error" role="alert">{searchError}</p>}{searched && !candidates.length && <p className="search-note">No US locations found. Try a nearby city with its state, or a five-digit ZIP.</p>}</div>
        {candidates.length > 0 && <div className="search-results"><p>Choose Your Observing Location</p><ul>{candidates.map(candidate => <li key={candidate.id}><button onClick={() => selectLocation(candidate)}><MapPin size={16} /><span>{candidate.name}</span><span aria-hidden="true">→</span></button></li>)}</ul></div>}
        {mode === 'favorites' && favoritesOpen && <div className="search-results favorites-menu">{preferences.favorites.length ? <ul>{preferences.favorites.map(item => <li key={item.id}><button onClick={() => selectLocation(item)}><Star size={16} /><span>{item.name}</span></button></li>)}</ul> : <p>No Saved Locations</p>}</div>}
        {!storageAvailable && <p className="storage-note">Device storage is unavailable. Favorites and display settings will last only for this visit.</p>}
      </section>
      {outlook && forecast &&
        <section className="recommendation compact-recommendation" aria-labelledby="recommendation-title">
          <div className="recommendation-topline"><button className="hero-refresh icon-button" aria-label="Refresh forecast" onClick={() => setRefresh(value => value + 1)} disabled={loading}><RefreshCw size={17} className={loading ? 'spin' : ''} /></button></div>
          <h1 id="recommendation-title" ref={headingRef}>{recommendationTitle}</h1>
          {recommendations.length ? <ol className="viewing-windows" role="list">
            {recommendations.map(({ night, window }) => <li key={night.date}>
              <p className="best-summary">
                <span className="status-dot" aria-hidden="true" />
                <span>
                  <span className="best-date">{day(night.start, zone, true)}</span>
                  {' @ '}
                  <span className="best-time">{windowText(window, zone)}</span>
                </span>
              </p>
              <div className="good-reason">
                <span>{Math.round(window.meanCloudCover)}% Clouds</span>
                <span>{duration(window.durationMinutes)}</span>
                {night.moonIllumination != null && <span className="recommendation-moon" title="Moon Brightness">
                  <Moon size={14} aria-hidden="true" />
                  <span className="sr-only">Moon Brightness </span>
                  {Math.round(night.moonIllumination * 100)}%
                </span>}
              </div>
            </li>)}
          </ol> : <p className="no-good-message">
            {noDarkness ? 'The sky does not reach astronomical darkness at this location in the next seven nights.'
              : hasNightData ? `No forecast window has two continuous dark hours with ${GREEN_CLOUD_COVER_MAX}% cloud cover or less.`
                : 'Nighttime cloud cover is unavailable for this location right now.'}
          </p>}
        </section>
      }
      <SharedHighlights key={forecast?.location.id} highlights={highlights.shared} timeZone={zone} />
    </header>

    <main>

      {forecastError && <div className="error-banner" role="alert"><div><strong>{forecast ? 'Refresh Unavailable' : 'Forecast Unavailable'}</strong><p>{forecastError}{forecast && ' The previously loaded forecast is shown below.'}</p></div><button onClick={() => setRefresh(value => value + 1)} disabled={loading}>Retry</button></div>}

      {!location && <section className="welcome"><div className="eyebrow"><Compass size={15} /> A Little Planning. A Clearer Night.</div><h1>Your Next Night<br />Under the Stars</h1><p>Find the best nights and hours to go out.<br />Clear skies, darker windows, and a full week ahead.</p><div className="welcome-prompt"><Search size={18} /><span>Search a US city or ZIP above to begin.</span></div></section>}

      {loading && !forecast && <section className="loading-panel" role="status"><LoaderCircle size={30} className="spin" /><h1>Looking for Clear Skies</h1><p>Checking the next seven nights and calculating dark hours for {location?.name}.</p></section>}

      {outlook && forecast && <>


        <section className="forecast-section" aria-labelledby="forecast-title">
          <h2 id="forecast-title" className="sr-only">Nightly Forecast</h2>
          {(stale || forecastError) && <p className="stale-note" role="status">This forecast may be out of date. Refresh before heading out.</p>}
          <ForecastTable nights={outlook.nights} location={forecast.location} highlights={highlights.nights} hasSharedHighlights={highlights.shared.length > 0} />
        </section>

      </>}
    </main>
    <footer className="app-footer">
      Created by Lance Larsen (<a href="https://www.LanceLarsen.com/" target="_blank" rel="noreferrer">www.LanceLarsen.com</a>)
    </footer>
    <Settings
      open={settingsOpen}
      onClose={closeSettings}
      forecast={forecast}
      location={activeLocation}
      skySources={highlights.sources}
      skySourceFailed={highlights.sourceFailed}
      version={document.querySelector<HTMLMetaElement>('meta[name="app-version"]')?.content ?? null}
      installAction={installAction}
    />
  </div>;
}
