import type { CSSProperties } from 'react'
import type { Location, Night, TimeInterval } from '../domain/types'
import { HOUR, formatTime } from '../domain/time'
import { MoonPhaseIcon } from './MoonPhaseIcon'
import { ForecastLaneIcon, type ForecastMetric } from './ForecastLaneIcon'
import './ForecastTable.css'

type Segment = TimeInterval & { label: string; tone: string }
type Metric = ForecastMetric
const metrics: Metric[] = ['Cloud', 'Temp', 'Wind', 'Precip', 'Moon']
const clock = (instant: number, zone: string) => formatTime(instant, zone).replace(':00', '')
const percent = (value: number | null | undefined) => value == null || !Number.isFinite(value) ? null : Math.round(value)

function segments(night: Night, interval: TimeInterval, metric: Metric): Segment[] {
  const source = metric === 'Moon' ? night.moonHorizonIntervals.map(row => ({
    ...row, label: row.aboveHorizon === null ? 'Unavailable' : row.aboveHorizon ? 'Above Horizon' : 'Below Horizon',
    tone: row.aboveHorizon === null ? 'unknown' : row.aboveHorizon ? 'moon-up' : 'moon-down',
  })) : night.rows.map(row => {
    const value = metric === 'Cloud' ? percent(row.cloudCover) : metric === 'Precip' ? percent(row.precipitationProbability)
      : metric === 'Temp' ? row.temperatureC == null ? null : Math.round(row.temperatureC * 9 / 5 + 32)
        : row.windSpeedKmh == null ? null : Math.round(row.windSpeedKmh / 1.609344)
    return { ...row, label: value === null ? '—' : `${value}${metric === 'Temp' ? '°F' : metric === 'Wind' ? ' mph' : '%'}`,
      tone: value === null ? 'unknown' : metric === 'Cloud' ? row.cloudCover! <= 10 ? 'cloud-clear' : row.cloudCover! <= 25 ? 'cloud-low' : row.cloudCover! <= 50 ? 'cloud-mid' : 'cloud-high' : metric.toLowerCase() }
  })
  const edges = [...new Set([interval.start, interval.end, ...source.flatMap(row => [row.start, row.end])
    .filter(edge => edge > interval.start && edge < interval.end)])].sort((a, b) => a - b)
  const result: Segment[] = []
  for (let index = 0; index < edges.length - 1; index++) {
    const start = edges[index], end = edges[index + 1]
    const row = source.find(item => item.start <= start && item.end >= end)
    const segment = { start, end, label: row?.label ?? '—', tone: row?.tone ?? 'unknown' }
    const previous = result.at(-1)
    if (previous && segment.tone !== 'unknown' && previous.end === start && previous.label === segment.label && previous.tone === segment.tone) previous.end = end
    else result.push(segment)
  }
  return result
}

/** Shared elapsed-time axis preserves actual interval lengths, including DST nights. */
export function ForecastTable({ nights, location, bestNightDate }: { nights: Night[]; location: Location; bestNightDate?: string }) {
  const offsets = nights.flatMap(night => (night.astronomicalDarkIntervals ?? night.darkIntervals).map(interval => ({ start: interval.start - night.start, end: interval.end - night.start })))
  const axisStart = offsets.length ? Math.min(...offsets.map(item => item.start)) : 6 * HOUR
  const axisEnd = offsets.length ? Math.max(...offsets.map(item => item.end)) : 18 * HOUR
  const span = Math.max(HOUR, axisEnd - axisStart)
  const base = nights[0]?.start ?? 0
  const ticks: number[] = [axisStart]
  const boundaryLabelClearance = HOUR * 55 / 60
  for (let value = Math.ceil(axisStart / HOUR) * HOUR; value < axisEnd; value += HOUR) {
    if (value - axisStart >= boundaryLabelClearance && axisEnd - value >= boundaryLabelClearance) ticks.push(value)
  }
  ticks.push(axisEnd)
  const position = (start: number, end: number, origin: number): CSSProperties => ({ left: `${(start - origin - axisStart) / span * 100}%`, width: `${(end - start) / span * 100}%` })
  const zone = location.timeZone
  return <section className="forecast-table" aria-label="Nightly Forecast">
    <p className="forecast-scroll-hint forecast-scroll-hint-top">Scroll Horizontally for Later Hours →</p>
    <div className="forecast-scroll" role="region" aria-label="Hourly forecast. Scroll horizontally for later hours." tabIndex={0}>
      <div className="forecast-sheet" style={{ '--timeline-width': `${Math.max(720, span / HOUR * 70)}px` } as CSSProperties}>
        <div className="forecast-time-header">
          <div className="forecast-date-header">Day / Date</div><div className="forecast-metric-spacer" />
          <div className="forecast-axis">{ticks.map(offset => <span key={offset} style={{ left: `${(offset - axisStart) / span * 100}%` }}>{clock(base + offset, zone)}</span>)}</div>
        </div>
        {nights.map(night => {
          const date = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' }).format(night.start)
          const differentClock = ticks.some(offset => clock(night.start + offset, zone) !== clock(base + offset, zone))
          const fullDark = night.astronomicalDarkIntervals ?? night.darkIntervals
          const darkText = fullDark.map(interval => `${clock(interval.start, zone)} – ${clock(interval.end, zone)}`).join(' · ')
          const remainingStart = night.darkIntervals[0]?.start
          const hasPassedHours = remainingStart !== undefined && fullDark.some(interval => interval.start < remainingStart)
          return <article className="forecast-night" key={night.date} aria-label={date}>
            <div className="forecast-night-heading"><div className="forecast-date"><MoonPhaseIcon instant={(night.start + night.end) / 2} size={46} /><h3>{date}</h3></div>
              <p>{darkText ? <>Dark<br />{darkText}</> : night.darkness === 'none' ? 'No Astronomical Night' : 'Dark Hours Unavailable'}</p>
              {hasPassedHours && <small>Remaining From {clock(remainingStart, zone)}</small>}
              {night.coverage !== 'complete' && <small>{night.coverage === 'missing' ? 'Forecast Not Yet Available' : 'Partial Forecast'}</small>}
              {night.bestWindow && <div className="forecast-recommendation"><strong className="badge">{night.date === bestNightDate ? 'Best' : 'Good'}</strong><span>{clock(night.bestWindow.start, zone)} – {clock(night.bestWindow.end, zone)}</span></div>}
              {night.darkerWindows.length > 0 && <small><strong>Darker Hours</strong><br />{night.darkerWindows.map(window => `${clock(window.start, zone)} – ${clock(window.end, zone)}`).join(' · ')}</small>}
              {!night.bestWindow && night.alternatives[0] && <small><strong>{night.alternatives[0].kind === 'shorter' ? 'Shorter Clear Window' : 'Less-Clear Alternative'}</strong><br />{clock(night.alternatives[0].start, zone)} – {clock(night.alternatives[0].end, zone)}</small>}
              {differentClock && <small>Clock Change · See Row Times</small>}
            </div>
            <div className="forecast-lanes">
              {differentClock && <div className="forecast-local-axis"><span>Local Time</span><div className="forecast-axis">{ticks.map(offset => <span key={offset} style={{ left: `${(offset - axisStart) / span * 100}%` }}>{clock(night.start + offset, zone)}</span>)}</div></div>}
              {metrics.map(metric => <div className={`forecast-lane ${metric === 'Moon' ? 'forecast-moon-lane' : ''}`} key={metric}>
                <span className="forecast-lane-label"><ForecastLaneIcon metric={metric} /></span>
                <div className="forecast-track" role="group" aria-label={`${metric} for ${date}`}>
                  {night.darkIntervals.map(interval => <div className="forecast-dark-strip" key={interval.start} style={position(interval.start, interval.end, night.start)}>
                    {segments(night, interval, metric).map(segment => <span key={segment.start} className={`forecast-segment ${segment.tone}`}
                      style={{ left: `${(segment.start - interval.start) / (interval.end - interval.start) * 100}%`, width: `${(segment.end - segment.start) / (interval.end - interval.start) * 100}%` }}
                      title={`${metric}: ${segment.label}, ${clock(segment.start, zone)} – ${clock(segment.end, zone)}`}
                      aria-label={`${metric}: ${segment.label}, ${clock(segment.start, zone)} to ${clock(segment.end, zone)}`}><span>{segment.label}</span></span>)}
                  </div>)}
                  {metric === 'Moon' && night.moonEvents.filter(event => night.darkIntervals.some(interval => event.time >= interval.start && event.time < interval.end)).map(event => {
                    const ratio = (event.time - night.start - axisStart) / span
                    return <span key={`${event.type}-${event.time}`} className={`forecast-moon-event ${ratio > .8 ? 'align-end' : ratio < .2 ? 'align-start' : ''}`} style={{ left: `${ratio * 100}%` }}>{event.type === 'rise' ? 'Rise' : 'Set'} {clock(event.time, zone)}</span>
                  })}
                </div>
              </div>)}
            </div>
          </article>
        })}
      </div>
    </div>
    <div className="forecast-table-notes"><p>Cloud = Sky Covered · Precip = Chance of Precipitation</p><p>Astronomical Dark Hours · Moon Rise/Set Shown Within Dark Hours</p><p className="forecast-scroll-hint">Scroll Horizontally for Later Hours →</p></div>
  </section>
}
