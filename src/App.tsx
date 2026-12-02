import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, Compass, List, LoaderCircle, LocateFixed, MapPin, Moon, RefreshCw, Search, Sparkles, Star, Thermometer, Trash2, Wind } from 'lucide-react';
import type { Forecast, Location, Night, ViewingWindow } from './domain/types';
import { buildForecast } from './domain/recommendations';
import { MoonPhaseIcon } from './components/MoonPhaseIcon';
import { WeatherIcon } from './components/WeatherIcon';
import { InstallApp } from './components/InstallApp';
import { fetchForecast, resolveCoordinates, searchLocations } from './services/providers';
import { readPreferences, savePreferences, type LocationMode } from './services/storage';

const time = (value: number, zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(value).replace(':00', '');
const day = (night: Night, zone: string, long = false) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: long ? 'long' : 'short', month: 'short', day: 'numeric' }).format(night.start);
const windowText = (window: ViewingWindow, zone: string) => `${time(window.start, zone)} – ${time(window.end, zone)}`;
const temp = (value: number | null) => value === null ? '—' : `${Math.round(value * 9 / 5 + 32)}°`;
const wind = (value: number | null) => value === null ? '—' : `${Math.round(value / 1.609344)} mph`;
const duration = (minutes: number) => {
  const rounded = Math.round(minutes);
  return rounded % 60 === 0 ? `${rounded / 60} hours` : `${Math.floor(rounded / 60)}h ${rounded % 60}m`;
};
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.';

function NightCard({ night, zone, best, expanded, onToggle }: { night: Night; zone: string; best: boolean; expanded: boolean; onToggle: () => void }) {
  const good = night.bestWindow;
  const unknown = night.coverage === 'missing';
  const clouds = good?.meanCloudCover;
  const rows = night.rows.filter(row => row.isDark);
  const alternative = night.alternatives[0];
  const knownRows = rows.filter(row => row.cloudCover !== null);
  const knownDuration = knownRows.reduce((sum, row) => sum + row.end - row.start, 0);
  const meanClouds = clouds ?? (knownDuration ? knownRows.reduce((sum, row) => sum + row.cloudCover! * (row.end - row.start), 0) / knownDuration : null);
  const condition = night.darkness === 'none' ? 'No Dark Hours' : meanClouds === null ? 'Not Available' : meanClouds <= 10 ? 'Clear' : meanClouds <= 25 ? 'Mostly Clear' : meanClouds <= 50 ? 'Partly Cloudy' : meanClouds <= 85 ? 'Mostly Cloudy' : 'Overcast';
  return <article className={`night-card ${good ? 'is-good' : ''} ${best ? 'is-best' : ''}`}>
    <button className="night-summary" onClick={onToggle} aria-expanded={expanded} aria-controls={`night-${night.date}`}>
      <span className="night-icons"><WeatherIcon cloudCover={meanClouds} size={32} /><MoonPhaseIcon instant={(night.start + night.end) / 2} size={20} /></span><span className="night-date"><strong>{day(night, zone)}</strong>{good && <span className={`badge ${best ? 'best' : ''}`}>{best ? 'Best' : 'Good'}</span>}</span>
      <span className="night-condition">{condition}</span>
      <span className="night-window">{good ? windowText(good, zone) : night.darkness === 'none' ? 'No Dark Hours' : unknown ? 'Not Yet Available' : 'No Good Window'}</span>
      <ChevronDown size={18} className={`chevron ${expanded ? 'open' : ''}`} aria-hidden="true" />
    </button>
    {expanded && <div className="night-details" id={`night-${night.date}`}>
      {rows.length > 0 && <div className="hourly-scroll" role="region" aria-label={`Hourly conditions for ${day(night, zone)}`} tabIndex={0}>
        <div className="hourly-grid">{rows.map(row => <div className={`hour ${row.cloudCover !== null && row.cloudCover <= 25 ? 'clear' : ''}`} key={row.start}>
          <strong>{time(row.start, zone)}</strong>
          <span className="hour-icons"><WeatherIcon cloudCover={row.cloudCover} size={36} /></span>
          <span className="cloud-value">{row.cloudCover === null ? 'Unknown' : `${Math.round(row.cloudCover)}%`}<small>clouds</small></span>
          <span aria-label={`Temperature ${temp(row.temperatureC)} Fahrenheit`}><Thermometer size={13} /> {temp(row.temperatureC)}</span>
          <span><Wind size={13} /> {wind(row.windSpeedKmh)}</span>
          {row.isDarker && <span className="dark-hour">Darker</span>}
        </div>)}</div>
      </div>}
      <div className="night-explanation">
        {(unknown || night.darkness === 'none') && <p>{night.darkness === 'none' ? 'No Dark Hours' : 'Forecast Not Yet Available'}</p>}
        {night.coverage === 'partial' && <p className="coverage-note">Partial Forecast</p>}
        {night.moonIllumination !== null && <span className="moon-note">Moon {Math.round(night.moonIllumination * 100)}% illuminated</span>}
      </div>
      {night.windows.length > 1 && <div className="window-list"><strong>More Good Windows</strong>{night.windows.filter(w => w !== good).map(w => <span key={w.start}>{windowText(w, zone)}</span>)}</div>}
      {night.darkerWindows.length > 0 && <div className="darker-note"><Sparkles size={16} /><span><strong>Darker Hours</strong> {night.darkerWindows.map(w => windowText(w, zone)).join(' · ')}</span></div>}
      {!good && alternative && <div className="alternative-note"><strong>{alternative.kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Alternative'}</strong><span>{windowText(alternative, zone)} · {duration(alternative.durationMinutes)} · {Math.round(alternative.meanCloudCover)}% clouds</span></div>}
    </div>}
  </article>;
}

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
  const [expanded, setExpanded] = useState<string | null>(null);
  const [clock, setClock] = useState(Date.now);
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
      setForecast(data); setClock(Date.now()); setExpanded(null);
    }).catch(error => { if (!controller.signal.aborted) setForecastError(message(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [location, refresh]);

  const outlook = useMemo(() => forecast ? buildForecast(forecast, clock) : null, [forecast, clock]);
  const zone = forecast?.location.timeZone ?? location?.timeZone ?? 'UTC';
  const best = outlook?.bestWindow;
  const bestNight = outlook?.nights.find(night => night.date === best?.nightDate);
  const darker = bestNight?.darkerWindows[0];
  const otherGood = outlook?.goodNights.filter(night => night.date !== bestNight?.date) ?? [];
  const activeLocation = forecast?.location ?? location;
  const isFavorite = !!location && preferences.favorites.some(item => item.id === location.id);
  const stale = !!forecast && clock - forecast.fetchedAt > 30 * 60_000;

  const selectLocation = useCallback((value: Location) => {
    locationAttempt.current++; searchRequest.current?.abort(); forecastRequest.current?.abort();
    setLocating(false); setSearching(false); setLocation({ ...value }); setForecast(null); setCandidates([]); setSearched(false); setSearchError(''); setExpanded(null);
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
    if (next === 'search' || next === 'geolocation') { setLocation(null); setForecast(null); setExpanded(null); }
    if (next === 'search') { setQuery(''); requestAnimationFrame(() => inputRef.current?.focus()); }
    if (next === 'geolocation') locateCurrentLocation();
  }

  function toggleFavorite() {
    if (!location) return;
    setPreferences(current => ({ ...current, favorites: isFavorite ? current.favorites.filter(item => item.id !== location.id) : [...current.favorites, activeLocation!].slice(-20) }));
  }

  return <div className="app-shell">
    <header className="app-header">
      <a href="#" className="brand" aria-label="Clear Night Sky Home"><img className="brand-icon" src="/icons/app-96.png" width="40" height="40" alt="" /><span>Clear Night Sky</span></a>
      <button className="mode-toggle" aria-pressed={preferences.redMode} onClick={() => setPreferences(current => ({ ...current, redMode: !current.redMode }))}><Moon size={15} /><span>Red Mode</span><span className="switch" aria-hidden="true" /></button>
    </header>

    <main>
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

      {forecastError && <div className="error-banner" role="alert"><div><strong>{forecast ? 'Refresh Unavailable' : 'Forecast Unavailable'}</strong><p>{forecastError}{forecast && ' The previously loaded forecast is shown below.'}</p></div><button onClick={() => setRefresh(value => value + 1)} disabled={loading}>Retry</button></div>}

      {!location && <section className="welcome hero-landscape"><div className="eyebrow"><Compass size={15} /> A Little Planning. A Clearer Night.</div><h1>Your Next Night<br />Under the Stars</h1><p>Find the best nights and hours to go out.<br />Clear skies, darker windows, and a full week ahead.</p><div className="welcome-prompt"><Search size={18} /><span>Search a US city or ZIP above to begin.</span></div></section>}

      {loading && !forecast && <section className="loading-panel hero-landscape" role="status"><LoaderCircle size={30} className="spin" /><h1>Looking for Clear Skies</h1><p>Checking the next seven nights and calculating dark hours for {location?.name}.</p></section>}

      {outlook && forecast && <>
        <section className={`recommendation hero-landscape ${!best ? 'no-good' : ''}`} aria-labelledby="recommendation-title">
          <div className="recommendation-topline"><button className="hero-refresh icon-button" aria-label="Refresh forecast" onClick={() => setRefresh(value => value + 1)} disabled={loading}><RefreshCw size={17} className={loading ? 'spin' : ''} /></button></div>
          <h1 id="recommendation-title" ref={headingRef}>{best ? 'Best Time to Stargaze' : 'No Good Nights Forecast'}</h1>
          {best && bestNight ? <><p className="best-date">{day(bestNight, zone, true)}</p><p className="best-time">{windowText(best, zone)}</p><div className="good-reason"><span className="status-dot" />Clear Skies · {duration(best.durationMinutes)}<span className="reason-clouds"> · {Math.round(best.meanCloudCover)}% Clouds</span></div>{darker ? <div className="dark-pill"><Moon size={17} /><span>Darker Hours: {windowText(darker, zone)}</span></div> : null}</> : <><p className="no-good-message">No clear-sky window lasts two continuous hours in the available forecast.</p>{outlook.alternatives.length ? <div className="hero-alternative"><span className="eyebrow">Best Available Alternative</span><strong>{outlook.alternatives[0].kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Window'}</strong><span>{day(outlook.nights.find(n => n.date === outlook.alternatives[0].nightDate)!, zone)} · {windowText(outlook.alternatives[0], zone)}</span><small>{duration(outlook.alternatives[0].durationMinutes)} · {Math.round(outlook.alternatives[0].meanCloudCover)}% clouds · Below good-night criteria</small></div> : <p className="hero-note">Keep an eye on the forecast—conditions and available coverage can change.</p>}</>}

        </section>

          {otherGood.length > 0 && <div className="other-good"><span className="other-label"><CalendarDays size={22} /> Other Good Nights</span><div>{otherGood.map(night => <button key={night.date} onClick={() => { setExpanded(night.date); document.getElementById(`row-${night.date}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}><strong>{day(night, zone)}</strong><span>{windowText(night.bestWindow!, zone)}</span><ChevronDown size={15} /></button>)}</div></div>}

        <section className="forecast-section" aria-labelledby="forecast-title">
          <h2 id="forecast-title" className="sr-only">Nightly Forecast</h2>
          {(stale || forecastError) && <p className="stale-note" role="status">This forecast may be out of date. Refresh before heading out.</p>}
          <div className="forecast-list">{outlook.nights.map(night => <div key={night.date} id={`row-${night.date}`}><NightCard night={night} zone={zone} best={night.date === bestNight?.date} expanded={expanded === night.date || (expanded === null && night.date === bestNight?.date)} onToggle={() => setExpanded(current => current === night.date || (current === null && night.date === bestNight?.date) ? '' : night.date)} /></div>)}</div>
        </section>

      </>}
    </main>
    <footer className="app-footer"><div><span><a href="https://www.weather.gov/" target="_blank" rel="noreferrer">National Weather Service</a></span>{forecast && <span className="freshness">Fetched {time(forecast.fetchedAt, zone)} · Issued {new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(forecast.issuedAt)}</span>}</div><p><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> / <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a></p><div className="footer-bottom"><InstallApp />{(preferences.favorites.length > 0 || preferences.recent || preferences.searchQuery) && <button onClick={() => { setQuery(''); setPreferences(current => ({ ...current, favorites: [], recent: null, searchQuery: '' })); }}><Trash2 size={12} /> Clear Saved Locations</button>}</div></footer>
  </div>;
}
