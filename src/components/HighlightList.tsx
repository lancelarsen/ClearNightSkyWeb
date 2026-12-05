import { Star } from 'lucide-react'
import type { NightHighlight } from '../domain/night-highlights'
import type { SharedHighlight } from '../domain/shared-highlights'
import { formatTime } from '../domain/time'

const time = (instant: number, zone: string) => formatTime(instant, zone).replace(':00', '')
const date = (instant: number, zone = 'UTC') => new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric' }).format(instant)
const windowLabel = (item: NightHighlight) => item.kind === 'deep-sky' ? 'Vespera II · Above 30°' : item.kind === 'meteor-shower' ? 'Radiant Window (Approx.)' : 'Both Above 10°'
const observingDate = (value: string) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00Z`))
const hasNightTiming = (item: NightHighlight) => item.windows.length > 0
  || (item.kind === 'deep-sky' && !!item.selection)
  || (item.kind === 'meteor-shower' && item.visibility === 'below-threshold')

function NightTiming({ item, timeZone, showLabel = true }: { item: NightHighlight; timeZone: string; showLabel?: boolean }) {
  if (item.kind === 'deep-sky' && item.selection) {
    const selection = item.selection
    return <>
      <p className="night-highlight-window">{selection.weather === 'clear' ? 'Suggested Window' : 'Potential Window'}: {' '}
        {time(selection.window.start, timeZone)} – {time(selection.window.end, timeZone)}
        {item.bestTime !== null && <> · Best Placed Near {time(item.bestTime, timeZone)}</>}
      </p>
      <p className="night-highlight-note">{selection.reasons.join(' · ')}</p>
    </>
  }
  if (!item.windows.length) return item.kind === 'meteor-shower' && item.visibility === 'below-threshold'
    ? <p className="night-highlight-note">The radiant stays low during dark hours.</p> : null
  return <p className="night-highlight-window">{showLabel && `${windowLabel(item)}: `}
    {item.windows.map(window => `${time(window.start, timeZone)} – ${time(window.end, timeZone)}`).join(' · ')}
    {item.kind === 'planet-pair' && <> · About {item.separationDegrees.toFixed(1)}° Apart{item.bestTime !== null && <> Near {time(item.bestTime, timeZone)}</>}</>}
  </p>
}

function SharedTargetTimes({ nights, timeZone }: { nights: SharedHighlight['nights']; timeZone: string }) {
  const timedNights = nights.filter(night => hasNightTiming(night.item))
  if (!timedNights.length) return null
  const moonNotes = (item: NightHighlight) => item.kind === 'deep-sky' ? item.selection?.reasons.filter(reason => /moon/i.test(reason)) ?? [] : []
  const commonMoon = moonNotes(nights[0].item).filter(note => nights.every(night => moonNotes(night.item).includes(note)))
  return <>
    <p className="shared-target-key"><span className="shared-target-dot" aria-hidden="true" /> Clear <span className="shared-target-dot is-conditional" aria-hidden="true" /> Clear Sky Unconfirmed</p>
    <table className="shared-target-times" aria-label="Nightly Viewing Windows">
      <thead><tr><th scope="col">Date</th><th scope="col">Window</th><th scope="col">Best Near</th></tr></thead>
      <tbody>{timedNights.map(night => {
        const item = night.item
        const selection = item.kind === 'deep-sky' ? item.selection : undefined
        return <tr key={night.date} className={selection?.weather === 'clear' ? 'is-clear' : ''}>
          <th scope="row">{observingDate(night.date)}</th>
          <td>{selection ? <>
            <span className="shared-target-window"><span className="shared-target-dot" aria-hidden="true" /><span className="sr-only">{selection.weather === 'clear' ? 'Suggested Window: ' : 'Potential Window: '}</span>{time(selection.window.start, timeZone)} – {time(selection.window.end, timeZone)}</span>
            {selection.reasons.filter(reason => !commonMoon.includes(reason)).map(reason => <span key={reason} className={reason === 'Clear Forecast Unconfirmed' ? 'sr-only' : /moon/i.test(reason) ? 'shared-target-reasons' : 'shared-target-duration'}>{reason.replace('Continuous Clear Sky', 'Clear').replace('Clear Forecast Unconfirmed', 'Clear Sky Unconfirmed')}</span>)}
          </> : <NightTiming item={item} timeZone={timeZone} showLabel={false} />}</td>
          <td className="shared-target-best"><span className="shared-target-mobile-label">Best Near </span>{item.bestTime === null ? 'Unknown' : time(item.bestTime, timeZone)}</td>
        </tr>
      })}</tbody>
    </table>
    {commonMoon.length > 0 && <p className="night-highlight-note shared-target-common">{commonMoon.join(' · ')} · All Listed Windows</p>}
  </>
}

export function HighlightList({ entries, timeZone }: { entries: { item: NightHighlight; nights?: SharedHighlight['nights'] }[]; timeZone: string }) {
  const peakRange = (start: number, end: number) => `${date(start, timeZone)}, ${time(start, timeZone)}${end > start ? ` – ${date(end, timeZone) !== date(start, timeZone) ? `${date(end, timeZone)}, ` : ''}${time(end, timeZone)}` : ''}`
  return <ul>{entries.map(({ item, nights }) => {
    const sources = item.sources
    const primary = sources[0]
    const timedNights = nights?.filter(night => hasNightTiming(night.item))
    return <li key={`${item.kind}:${item.id}`}>
      <Star size={13} className="night-highlight-star" aria-hidden="true" />
      <div className="night-highlight-copy"><p><strong>{primary ? <a className="night-highlight-title" href={primary.url} target="_blank" rel="noreferrer"
        aria-label={`Learn more about ${item.title} on ${primary.label} (opens in a new tab)`}>{item.title}</a> : item.title}.</strong>{' '}{item.kind === 'meteor-shower' ? 'Active. Watch with the unaided eye.'
          : item.kind === 'deep-sky' && item.suitability ? item.suitability.reasons.join(' · ') : item.summary}
        {item.kind === 'meteor-shower' && item.peak && <>{' '}<span className="night-highlight-note">{item.peakPrecision === 'hour' || item.peakPrecision === 'range'
          ? `Peak Around ${peakRange(item.peak.start, item.peak.end)}`
          : item.peakPrecision === 'date-range' ? `Peak Night: ${date(item.peak.start)} – ${date(item.peak.end - 1)} (Source Dates)`
            : item.peakPrecision === 'day' ? `Peak Around ${date(item.peak.start)} (UTC Date)` : 'Peak Timing Uncertain'}</span></>}
        {!!timedNights?.length && !(item.kind === 'deep-sky' && item.suitability) && <>{' · '}<span className="night-highlight-note">{windowLabel(item)}</span></>}
        </p>
        {item.kind === 'deep-sky' && item.suitability && item.suitability.cautions.length > 0 && <p className="night-highlight-note">{item.suitability.cautions.join(' · ')}</p>}
        {nights && item.kind === 'deep-sky' ? <SharedTargetTimes nights={nights} timeZone={timeZone} /> : nights ? !!timedNights?.length && <>
          <dl className="shared-highlight-times">{timedNights.map(night => <div key={night.date}>
            <dt>{observingDate(night.date)}</dt><dd><NightTiming item={night.item} timeZone={timeZone} showLabel={false} /></dd>
          </div>)}</dl>
        </> : <NightTiming item={item} timeZone={timeZone} />}
        {item.kind === 'deep-sky' && item.equipmentNote && <p className="night-highlight-note">{item.equipmentNote.replace(/^Vespera II:\s*/i, '').replace(/^./, letter => letter.toUpperCase())}</p>}
        {sources.length > 1 && <div className="night-highlight-sources">{sources.slice(1).map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"
          aria-label={`Learn more about ${item.title}: ${source.label} (opens in a new tab)`}>{source.label}<span className="sr-only"> (opens in a new tab)</span></a>)}</div>}
      </div>
    </li>
  })}</ul>
}
