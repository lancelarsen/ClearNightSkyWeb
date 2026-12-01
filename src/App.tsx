import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, Cloud, Compass, Heart, LoaderCircle, LocateFixed, MapPin, Moon, RefreshCw, Search, Sparkles, Star, Thermometer, Trash2, Wind, X } from 'lucide-react';
import type { Forecast, Location, Night, ViewingWindow } from './domain/types';
import { buildForecast } from './domain/recommendations';
import { localDate } from './domain/time';
import { fetchForecast, resolveCoordinates, searchLocations } from './services/providers';
import { readPreferences, savePreferences } from './services/storage';

const time = (value: number, zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(value).replace(':00', '');
const day = (night: Night, zone: string, long = false) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: long ? 'long' : 'short', month: 'short', day: 'numeric' }).format(night.start);
const windowText = (window: ViewingWindow, zone: string, annotate = true) => `${time(window.start, zone)} – ${time(window.end, zone)}${annotate && localDate(window.start, zone) !== window.nightDate ? ' (Next Morning)' : annotate && localDate(window.end, zone) !== window.nightDate ? ' (Overnight)' : ''}`;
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
  const condition = night.darkness === 'none' ? 'No Dark Hours' : meanClouds === null ? 'Not Available' : meanClouds <= 25 ? 'Mostly Clear' : meanClouds <= 50 ? 'Partly Cloudy' : meanClouds <= 85 ? 'Mostly Cloudy' : 'Cloudy';
  return <article className={`night-card ${good ? 'is-good' : ''} ${best ? 'is-best' : ''}`}>
    <button className="night-summary" onClick={onToggle} aria-expanded={expanded} aria-controls={`night-${night.date}`}>
      <span className="night-date">{meanClouds !== null && meanClouds <= 25 ? <Moon size={21} aria-hidden="true" /> : <Cloud size={21} aria-hidden="true" />}<strong>{day(night, zone)}</strong>{good && <span className={`badge ${best ? 'best' : ''}`}>{best ? 'Best' : 'Good'}</span>}</span>
      {!good && <span className="night-condition">{condition}</span>}
      <span className="night-window">{good ? windowText(good, zone) : night.darkness === 'none' ? 'No Dark Hours' : unknown ? 'Not Yet Available' : 'No Good Window'}</span>
      <ChevronDown size={18} className={`chevron ${expanded ? 'open' : ''}`} aria-hidden="true" />
    </button>
    {expanded && <div className="night-details" id={`night-${night.date}`}>
      {rows.length > 0 && <div className="hourly-scroll" role="region" aria-label={`Hourly conditions for ${day(night, zone)}`} tabIndex={0}>
        <div className="hourly-grid">{rows.map(row => <div className={`hour ${row.cloudCover !== null && row.cloudCover <= 25 ? 'clear' : ''}`} key={row.start}>
          <strong><Moon size={15} /> {time(row.start, zone)}</strong>
          <span className="cloud-value"><Cloud size={20} />{row.cloudCover === null ? 'Unknown' : `${Math.round(row.cloudCover)}%`}<small>clouds</small></span>
          <span aria-label={`Temperature ${temp(row.temperatureC)} Fahrenheit`}><Thermometer size={13} /> {temp(row.temperatureC)}</span>
          <span><Wind size={13} /> {wind(row.windSpeedKmh)}</span>
          {row.isDarker && <span className="dark-hour">Darker</span>}
        </div>)}</div>
      </div>}
      <div className="night-explanation">
        <p>{good ? <><strong>{duration(good.durationMinutes)} of clear skies.</strong> {Math.round(clouds!)}% average cloud cover.</> : night.darkness === 'none' ? 'The Sun does not reach astronomical darkness during this night.' : unknown ? 'NWS forecast coverage is not available for this night yet. Check again closer to the date.' : 'No clear-sky window lasts at least two continuous hours.'}</p>
        {night.coverage === 'partial' && <p className="coverage-note">Partial forecast: only available hours are shown. Gaps are not treated as clear skies.</p>}
        {night.moonIllumination !== null && <span className="moon-note"><Moon size={14} /> Moon {Math.round(night.moonIllumination * 100)}% illuminated</span>}
      </div>
      {night.windows.length > 1 && <div className="window-list"><strong>More Good Windows</strong>{night.windows.filter(w => w !== good).map(w => <span key={w.start}>{windowText(w, zone)}</span>)}</div>}
      {night.darkerWindows.length > 0 && <div className="darker-note"><Sparkles size={16} /><span><strong>Darker Hours</strong> {night.darkerWindows.map(w => windowText(w, zone)).join(' · ')}<small>Better for faint stars and deep-sky objects</small></span></div>}
      {!good && alternative && <div className="alternative-note"><strong>{alternative.kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Alternative'}</strong><span>{windowText(alternative, zone)} · {duration(alternative.durationMinutes)} · {Math.round(alternative.meanCloudCover)}% clouds</span><small>Below our good-night criteria</small></div>}
    </div>}
  </article>;
}

export default function App() {
  const [initial] = useState(readPreferences);
  const [preferences, setPreferences] = useState(initial.preferences);
  const [storageAvailable, setStorageAvailable] = useState(initial.available);
  const [location, setLocation] = useState<Location | null>(initial.preferences.recent);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [query, setQuery] = useState('');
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
    const controller = new AbortController();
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

  function selectLocation(value: Location) {
    locationAttempt.current++; searchRequest.current?.abort();
    setLocating(false); setSearching(false); setLocation(value); setForecast(null); setCandidates([]); setSearched(false); setSearchError(''); setExpanded(null);
    setPreferences(current => ({ ...current, recent: value }));
  }

  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (query.trim().length < 2) { setSearchError('Enter a US city or ZIP code to search.'); return; }
    locationAttempt.current++; setLocating(false); searchRequest.current?.abort();
    const controller = new AbortController(); searchRequest.current = controller;
    setSearching(true); setSearchError(''); setCandidates([]); setSearched(false);
    try { const results = await searchLocations(query.trim(), controller.signal); if (!controller.signal.aborted) { setCandidates(results); setSearched(true); } }
    catch (error) { if (!controller.signal.aborted) setSearchError(message(error)); }
    finally { if (!controller.signal.aborted) setSearching(false); }
  }

  function useMyLocation() {
    searchRequest.current?.abort(); setSearching(false); setCandidates([]); setSearched(false); setSearchError('');
    if (!navigator.geolocation) { setSearchError('Location is unavailable in this browser. Please search by city or ZIP.'); return; }
    const attempt = ++locationAttempt.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async position => {
      if (attempt !== locationAttempt.current) return;
      try {
        const result = await resolveCoordinates(position.coords.latitude, position.coords.longitude);
        if (attempt === locationAttempt.current) { setCandidates([result]); setSearched(true); }
      } catch (error) { if (attempt === locationAttempt.current) setSearchError(`${message(error)} You can also search by city or ZIP.`); }
      finally { if (attempt === locationAttempt.current) setLocating(false); }
    }, error => {
      if (attempt !== locationAttempt.current) return;
      setLocating(false);
      setSearchError(error.code === 1 ? 'Location permission was denied. Search by city or ZIP instead.' : 'We could not find your location. Search by city or ZIP, or try again.');
    }, { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 });
  }

  function toggleFavorite() {
    if (!location) return;
    setPreferences(current => ({ ...current, favorites: isFavorite ? current.favorites.filter(item => item.id !== location.id) : [...current.favorites, activeLocation!].slice(-20) }));
  }

  return <div className="app-shell">
    <header className="app-header">
      <a href="#" className="brand" aria-label="ClearNightSky Home"><svg width="32" height="36" viewBox="0 0 32 36" aria-hidden="true"><path d="M16 0 19 13 32 18 19 21 16 36 13 21 0 18 13 13Z" fill="currentColor" /></svg><span>ClearNightSky</span></a>
      <button className="mode-toggle" aria-pressed={preferences.redMode} onClick={() => setPreferences(current => ({ ...current, redMode: !current.redMode }))}><Moon size={15} /><span>Red Mode</span><span className="switch" aria-hidden="true" /></button>
    </header>

    <main>
      <section className="location-panel" aria-label="Choose an observing location">
        <div className="location-current"><div className="selected-location"><MapPin size={18} /><span>{activeLocation?.name ?? 'Find Your Clear Night'}</span></div>{location && <button className={`icon-button favorite-toggle ${isFavorite ? 'saved' : ''}`} aria-label={isFavorite ? 'Remove current location from favorites' : 'Save current location to favorites'} aria-pressed={isFavorite} onClick={toggleFavorite}><Star size={20} fill={isFavorite ? 'currentColor' : 'none'} /></button>}</div>
        <form className="search-form" onSubmit={search}>
          <label className="search-field"><Search size={18} /><span className="sr-only">City, State or ZIP</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="City, State or ZIP" autoComplete="off" maxLength={100} />{query && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => { setQuery(''); setCandidates([]); setSearched(false); setSearchError(''); searchRequest.current?.abort(); setSearching(false); }}><X size={16} /></button>}</label>
          <button className="search-submit" disabled={searching} type="submit">{searching ? <LoaderCircle size={18} className="spin" /> : 'Search'}</button>
          <button className="locate-button" type="button" onClick={useMyLocation} disabled={locating}><LocateFixed size={18} className={locating ? 'spin' : ''} /><span>{locating ? 'Locating…' : 'Use My Location'}</span></button>
        </form>
        <div aria-live="polite">{searchError && <p className="inline-error" role="alert">{searchError}</p>}{searched && !candidates.length && <p className="search-note">No US locations found. Try a nearby city with its state, or a five-digit ZIP.</p>}</div>
        {candidates.length > 0 && <div className="search-results"><p>Choose Your Observing Location</p><ul>{candidates.map(candidate => <li key={candidate.id}><button onClick={() => selectLocation(candidate)}><MapPin size={16} /><span>{candidate.name}<small>{candidate.timeZone.replaceAll('_', ' ')}</small></span><span aria-hidden="true">→</span></button></li>)}</ul></div>}
        {preferences.favorites.length > 0 && <div className="favorites"><span className="favorites-label"><Star size={12} /> Favorites</span>{preferences.favorites.map(item => <span className={`favorite-chip ${location?.id === item.id ? 'active' : ''}`} key={item.id}><button onClick={() => selectLocation(item)}>{item.name}</button><button aria-label={`Remove ${item.name} from favorites`} onClick={() => setPreferences(current => ({ ...current, favorites: current.favorites.filter(fav => fav.id !== item.id) }))}><X size={12} /></button></span>)}</div>}
        {!storageAvailable && <p className="storage-note">Device storage is unavailable. Favorites and display settings will last only for this visit.</p>}
        {!location && <p className="search-note">Place searches go to Open-Meteo. Coordinates go to NWS for your forecast. Saved locations stay on this device.</p>}
      </section>

      {forecastError && <div className="error-banner" role="alert"><div><strong>{forecast ? 'Refresh Unavailable' : 'Forecast Unavailable'}</strong><p>{forecastError}{forecast && ' The previously loaded forecast is shown below.'}</p></div><button onClick={() => setRefresh(value => value + 1)} disabled={loading}>Retry</button></div>}

      {!location && <section className="welcome hero-landscape"><div className="eyebrow"><Compass size={15} /> A Little Planning. A Clearer Night.</div><h1>Your Next Night<br />Under the Stars</h1><p>Find the best nights and hours to go out.<br />Clear skies, darker windows, and a full week ahead.</p><div className="welcome-prompt"><Search size={18} /><span>Search a US city or ZIP above to begin.</span></div><span className="welcome-detail">Seven nights · No account needed · NWS forecasts</span></section>}

      {loading && !forecast && <section className="loading-panel hero-landscape" role="status"><LoaderCircle size={30} className="spin" /><h1>Looking for Clear Skies</h1><p>Checking the next seven nights and calculating dark hours for {location?.name}.</p></section>}

      {outlook && forecast && <>
        <section className={`recommendation hero-landscape ${!best ? 'no-good' : ''}`} aria-labelledby="recommendation-title">
          <div className="recommendation-topline"><button className="hero-refresh icon-button" aria-label="Refresh forecast" onClick={() => setRefresh(value => value + 1)} disabled={loading}><RefreshCw size={17} className={loading ? 'spin' : ''} /></button></div>
          <h1 id="recommendation-title" ref={headingRef}>{best ? 'Best Time to Stargaze' : 'No Good Nights Forecast'}</h1>
          {best && bestNight ? <><p className="best-date">{day(bestNight, zone, true)}</p><p className="best-time">{windowText(best, zone, false)}</p>{localDate(best.start, zone) !== best.nightDate && <p className="window-day-note">{new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' }).format(best.start)} · After Midnight</p>}{localDate(best.start, zone) === best.nightDate && localDate(best.end, zone) !== best.nightDate && <p className="window-day-note">Continues Into the Next Morning</p>}<div className="good-reason"><span className="status-dot" />Clear Skies · {duration(best.durationMinutes)}<span className="reason-clouds"> · {Math.round(best.meanCloudCover)}% Clouds</span></div>{darker ? <div className="dark-pill"><Moon size={17} /><span>Darker Hours: {windowText(darker, zone)}</span></div> : <p className="hero-note">Clear skies for general stargazing. Darker hours have stricter cloud and moonlight criteria.</p>}</> : <><p className="no-good-message">No clear-sky window lasts two continuous hours in the available forecast.</p>{outlook.alternatives.length ? <div className="hero-alternative"><span className="eyebrow">Best Available Alternative</span><strong>{outlook.alternatives[0].kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Window'}</strong><span>{day(outlook.nights.find(n => n.date === outlook.alternatives[0].nightDate)!, zone)} · {windowText(outlook.alternatives[0], zone)}</span><small>{duration(outlook.alternatives[0].durationMinutes)} · {Math.round(outlook.alternatives[0].meanCloudCover)}% clouds · Below good-night criteria</small></div> : <p className="hero-note">Keep an eye on the forecast—conditions and available coverage can change.</p>}</>}

          <span className="location-time">All times in {zone.replaceAll('_', ' ')}</span>
        </section>

          {otherGood.length > 0 && <div className="other-good"><span className="other-label"><CalendarDays size={22} /> Other Good Nights</span><div>{otherGood.map(night => <button key={night.date} onClick={() => { setExpanded(night.date); document.getElementById(`row-${night.date}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}><strong>{day(night, zone)}</strong><span>{windowText(night.bestWindow!, zone)}</span><ChevronDown size={15} /></button>)}</div></div>}

        <section className="forecast-section" aria-labelledby="forecast-title">
          <div className="section-heading"><div><h2 id="forecast-title"><CalendarDays size={22} /> Seven-Night Forecast</h2><p>Tap a night to explore its viewing hours.</p></div><span className="night-count">7 Nights</span></div>
          {(stale || forecastError) && <p className="stale-note" role="status">This forecast may be out of date. Refresh before heading out.</p>}
          <div className="forecast-list">{outlook.nights.map(night => <div key={night.date} id={`row-${night.date}`}><NightCard night={night} zone={zone} best={night.date === bestNight?.date} expanded={expanded === night.date || (expanded === null && night.date === bestNight?.date)} onToggle={() => setExpanded(current => current === night.date || (current === null && night.date === bestNight?.date) ? '' : night.date)} /></div>)}</div>
          <div className="forecast-legend"><span><i className="legend-good" /> Good: clear skies for 2+ hours</span><span><Moon size={12} /> Darker: better for faint objects</span></div>
          <p className="time-explainer">Overnight hours belong to the evening date. Temperatures are °F; wind is mph. Recommendations consider sky clarity and moonlight, not comfort.</p>
        </section>

        <details className="how-it-works"><summary>How We Choose a Good Night<ChevronDown size={16} /></summary><p>We look for at least two continuous hours of astronomical darkness with cloud cover at or below 25%. Clearer skies rank higher; less moonlight also helps. A bright Moon does not rule out an otherwise clear night.</p><p>Darker hours have at most 10% clouds and either the Moon below the horizon or less than 25% illumination. These are planning guidelines, not a guarantee of observing conditions. Missing data never counts as clear skies.</p><p>Temperature and wind help you decide what feels comfortable. Check local conditions and NWS alerts before heading out.</p></details>
      </>}
    </main>
    <footer className="app-footer"><div><span><Cloud size={15} /> Weather from <a href="https://www.weather.gov/" target="_blank" rel="noreferrer">National Weather Service</a></span>{forecast && <span className="freshness">Fetched {time(forecast.fetchedAt, zone)} · Issued {new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(forecast.issuedAt)}</span>}</div><p>Location search by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> / <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a>. US locations only.</p><div className="footer-bottom"><span><Heart size={12} /> Free, non-commercial & account-free</span>{(preferences.favorites.length > 0 || preferences.recent) && <button onClick={() => setPreferences(current => ({ ...current, favorites: [], recent: null }))}><Trash2 size={12} /> Clear Saved Locations</button>}</div></footer>
  </div>;
}
