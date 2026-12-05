import { Star } from 'lucide-react'
import type { NightHighlights as Highlights } from '../domain/night-highlights'
import { formatTime } from '../domain/time'
import './NightHighlights.css'

export function NightHighlights({ highlights, timeZone, showCoverageNote = false }: {
  highlights: Highlights
  timeZone: string
  showCoverageNote?: boolean
}) {
  const time = (instant: number) => formatTime(instant, timeZone).replace(':00', '')
  const date = (instant: number, zone = 'UTC') => new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric' }).format(instant)
  const peakRange = (start: number, end: number) => `${date(start, timeZone)}, ${time(start)}${end > start ? ` – ${date(end, timeZone) !== date(start, timeZone) ? `${date(end, timeZone)}, ` : ''}${time(end)}` : ''}`
  if (highlights.status === 'no-darkness') return null
  const coverageNote = showCoverageNote && highlights.meteorCoverage !== 'covered'
  if (highlights.status === 'ready' && !highlights.items.length && !coverageNote && !highlights.warnings.length) return null
  return <section className="night-highlights" aria-label={`Sky Highlights for ${highlights.nightDate}`}>
    {highlights.items.length > 0 && <ul>{highlights.items.map(item => {
      const sources = item.sources.filter(source => !source.url.startsWith('https://github.com/'))
      const primary = sources[0]
      return <li key={item.id}>
      <Star size={13} className="night-highlight-star" aria-hidden="true" />
      <div className="night-highlight-copy"><p><strong>{primary ? <a className="night-highlight-title" href={primary.url} target="_blank" rel="noreferrer"
        aria-label={`Learn more about ${item.title} on ${primary.label} (opens in a new tab)`}>{item.title}</a> : item.title}.</strong>{' '}{item.kind === 'meteor-shower' ? 'Active. Watch with the unaided eye.' : item.summary}</p>
        {item.kind === 'meteor-shower' && item.peak && <p className="night-highlight-note">{item.peakPrecision === 'hour' || item.peakPrecision === 'range'
          ? `Peak Around ${peakRange(item.peak.start, item.peak.end)}`
          : item.peakPrecision === 'day' ? `Peak Around ${date(item.peak.start)} (UTC Date)`
            : 'Peak Timing Uncertain'}</p>}
        {item.windows.length > 0 && <p className="night-highlight-window">{item.kind === 'deep-sky' ? 'Vespera II · Above 30°' : item.kind === 'meteor-shower' ? 'Radiant Window (Approx.)' : 'Both Above 10°'}:{' '}
          {item.windows.map(window => `${time(window.start)} – ${time(window.end)}`).join(' · ')}
          {item.kind === 'planet-pair' && <> · About {item.separationDegrees.toFixed(1)}° Apart{item.bestTime !== null && <> Near {time(item.bestTime)}</>}</>}
        </p>}
        {item.kind === 'meteor-shower' && item.visibility !== 'usable' && <p className="night-highlight-note">{item.visibility === 'below-threshold' ? 'The radiant stays low during dark hours.' : 'Local visibility is unavailable.'}</p>}
        {item.kind === 'deep-sky' && item.equipmentNote && <p className="night-highlight-note">{item.equipmentNote.replace(/^Vespera II:\s*/i, '').replace(/^./, letter => letter.toUpperCase())}</p>}
        {sources.length > 1 && <div className="night-highlight-sources">{sources.slice(1).map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"
          aria-label={`Learn more about ${item.title}: ${source.label} (opens in a new tab)`}>{source.label}<span className="sr-only"> (opens in a new tab)</span></a>)}</div>}
      </div>
    </li>})}</ul>}
    {(highlights.status === 'unavailable' || highlights.warnings.length > 0) && <p className="night-highlights-status">{highlights.items.length ? 'Some sky highlights are unavailable.' : 'Sky highlights are unavailable for this night.'}</p>}
    {coverageNote && <p className="night-highlights-status">{highlights.meteorCoverage === 'partial' ? 'Meteor shower coverage is incomplete for these dates.' : 'Meteor shower information is unavailable for these dates.'} Other listed targets are calculated for your location.</p>}
  </section>
}
