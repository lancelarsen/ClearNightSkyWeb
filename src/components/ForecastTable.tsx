import { useMemo, useRef, type CSSProperties } from 'react'
import type { Location, Night, TimeInterval } from '../domain/types'
import { GREEN_CLOUD_COVER_MAX } from '../domain/recommendations'
import { HOUR, formatTime } from '../domain/time'
import { MoonPhaseIcon } from './MoonPhaseIcon'
import { ForecastLaneIcon, type ForecastMetric } from './ForecastLaneIcon'
import { buildNightHighlights } from '../domain/night-highlights'
import { skyCatalog } from '../data/sky-catalog'
import { NightHighlights } from './NightHighlights'
import './ForecastTable.css'

type Segment = TimeInterval & { label: string; tone: string }
type Metric = ForecastMetric
const metrics: Metric[] = ['Cloud', 'Temp', 'Wind', 'Precip', 'Moon']
const clock = (instant: number, zone: string) => formatTime(instant, zone).replace(':00', '')
const percent = (value: number | null | undefined) => value == null || !Number.isFinite(value) ? null : Math.round(value)

const validCloudCover = (cloud: number | null): cloud is number => cloud !== null && Number.isFinite(cloud) && cloud >= 0 && cloud <= 100

function cloudTone(cloud: number | null): string {
  if (!validCloudCover(cloud)) return 'unknown'
  if (cloud <= GREEN_CLOUD_COVER_MAX) return 'cloud-clear'
  if (cloud <= 25) return 'cloud-low'
  if (cloud <= 50) return 'cloud-mid'
  return 'cloud-high'
}

function lowestCloudCover(night: Night, darkIntervals: TimeInterval[]): number | null {
  let lowest: number | null = null
  for (const { cloudCover, start, end } of night.rows) {
    if (!validCloudCover(cloudCover)) continue
    if (!darkIntervals.some(dark => Math.max(start, dark.start) < Math.min(end, dark.end))) continue
    lowest = lowest === null ? cloudCover : Math.min(lowest, cloudCover)
  }
  return lowest
}

function segments(night: Night, interval: TimeInterval, metric: Metric, zone: string): Segment[] {
  const source = metric === 'Moon' ? night.moonHorizonIntervals.map(row => ({
    ...row, label: row.aboveHorizon === null ? 'Unavailable' : row.aboveHorizon ? 'Above Horizon' : 'Below Horizon',
    tone: row.aboveHorizon === null ? 'unknown' : row.aboveHorizon ? 'moon-up' : 'moon-down',
  })) : night.rows.map(row => {
    const value = metric === 'Cloud' ? percent(validCloudCover(row.cloudCover) ? row.cloudCover : null) : metric === 'Precip' ? percent(row.precipitationProbability)
      : metric === 'Temp' ? row.temperatureC == null ? null : Math.round(row.temperatureC * 9 / 5 + 32)
        : row.windSpeedKmh == null ? null : Math.round(row.windSpeedKmh / 1.609344)
    return { ...row, label: value === null ? '—' : `${value}${metric === 'Temp' ? '°F' : metric === 'Wind' ? ' mph' : '%'}`,
      tone: metric === 'Cloud' ? cloudTone(row.cloudCover) : value === null ? 'unknown' : metric.toLowerCase() }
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
  if (metric !== 'Moon') return result
  return result.map(segment => {
    const event = night.moonEvents.find(item => item.time === segment.end
      && item.time > interval.start && item.time < interval.end
      && (item.type === 'rise' ? segment.tone === 'moon-down' : segment.tone === 'moon-up'))
    return event ? { ...segment, label: `${segment.label} (${event.type === 'rise' ? 'Rise' : 'Set'} ${clock(event.time, zone)})` } : segment
  })
}

/** Shared elapsed-time axis preserves actual interval lengths, including DST nights. */
export function ForecastTable({ nights, location }: { nights: Night[]; location: Location }) {
  // Weather refreshes and the minute clock replace Night objects, but do not change the sky.
  const skyRequest = JSON.stringify({ latitude: location.latitude, longitude: location.longitude, timeZone: location.timeZone,
    nights: nights.map(night => ({ date: night.date, darkness: night.darkness, darkIntervals: night.astronomicalDarkIntervals ?? night.darkIntervals })) })
  const highlights = useMemo(() => {
    const request = JSON.parse(skyRequest) as Pick<Location, 'latitude' | 'longitude' | 'timeZone'> & {
      nights: Pick<Night, 'date' | 'darkness' | 'darkIntervals'>[]
    }
    return request.nights.map(night => buildNightHighlights(request, night, skyCatalog))
  }, [skyRequest])
  const coverageNoteIndex = highlights.findIndex(result => result.status !== 'no-darkness' && result.meteorCoverage !== 'covered')
  const headerScroll = useRef<HTMLDivElement>(null)
  const rowScroll = useRef<HTMLDivElement>(null)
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
  const weekdayFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short' })
  const monthDayFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric' })
  function syncScroll(source: HTMLDivElement, target: HTMLDivElement | null) {
    if (target && target.scrollLeft !== source.scrollLeft) target.scrollLeft = source.scrollLeft
  }
  return <section className="forecast-table" aria-label="Nightly Forecast" style={{ '--timeline-width': `${Math.max(720, span / HOUR * 70)}px` } as CSSProperties}>
    <div className="forecast-sticky-header">
      <div className="forecast-header-scroll" ref={headerScroll} tabIndex={-1} onScroll={event => syncScroll(event.currentTarget, rowScroll.current)}>
        <div className="forecast-sheet">
          <div className="forecast-time-header">
            <div className="forecast-axis">{ticks.map(offset => <span key={offset} style={{ left: `${(offset - axisStart) / span * 100}%` }}>{clock(base + offset, zone)}</span>)}</div>
          </div>
        </div>
      </div>
    </div>
    <div className="forecast-scroll" ref={rowScroll} role="region" aria-label="Hourly forecast. Scroll horizontally for later hours." tabIndex={0} onScroll={event => syncScroll(event.currentTarget, headerScroll.current)}>
      <div className="forecast-sheet">
        {nights.map((night, nightIndex) => {
          const weekday = weekdayFormat.format(night.start)
          const monthDay = monthDayFormat.format(night.start)
          const date = `${weekday}, ${monthDay}`
          const differentClock = ticks.some(offset => clock(night.start + offset, zone) !== clock(base + offset, zone))
          const fullDark = night.astronomicalDarkIntervals ?? night.darkIntervals
          const lowestCloud = lowestCloudCover(night, fullDark)
          const cloudSummary = lowestCloud === null ? 'Nighttime Cloud Cover Unavailable' : `Clearest Forecast: ${lowestCloud}% Cloud Cover`
          return <article className="forecast-night" key={night.date} aria-label={date}>
            <div className="forecast-night-heading">
              <div className="forecast-date">
                <h3><span>{weekday}</span><span>{monthDay}</span></h3>
                <MoonPhaseIcon instant={(night.start + night.end) / 2} size={46} />
                {night.moonIllumination != null && <span className="forecast-moon-brightness" title="Moon Brightness">
                  <span className="sr-only">Moon Brightness </span>{Math.round(night.moonIllumination * 100)}%
                </span>}
              </div>
              {fullDark.length === 0 && <p>{night.darkness === 'none' ? 'No Astronomical Night' : 'Dark Hours Unavailable'}</p>}
              {night.coverage !== 'complete' && <small>{night.coverage === 'missing' ? 'Forecast Not Yet Available' : 'Partial Forecast'}</small>}
              <span className={`forecast-night-cloud ${cloudTone(lowestCloud)}`} role="img" aria-label={cloudSummary} title={cloudSummary} />
              {differentClock && <small>Clock Change · See Row Times</small>}
            </div>
            <div className="forecast-lanes">
              {differentClock && <div className="forecast-local-axis"><span>Local Time</span><div className="forecast-axis">{ticks.map(offset => <span key={offset} style={{ left: `${(offset - axisStart) / span * 100}%` }}>{clock(night.start + offset, zone)}</span>)}</div></div>}
              {metrics.map(metric => <div className="forecast-lane" key={metric}>
                <span className="forecast-lane-label"><ForecastLaneIcon metric={metric} /></span>
                <div className="forecast-track" role="group" aria-label={`${metric} for ${date}`}>
                  {fullDark.map(interval => <div className="forecast-dark-strip" key={interval.start} style={position(interval.start, interval.end, night.start)}>
                    {segments(night, interval, metric, zone).map(segment => {
                      const value = `${metric}: ${segment.tone === 'unknown' ? 'Unavailable' : segment.label}`
                      const start = clock(segment.start, zone), end = clock(segment.end, zone)
                      return <span key={segment.start} className={`forecast-segment ${segment.tone}`}
                        style={{ left: `${(segment.start - interval.start) / (interval.end - interval.start) * 100}%`, width: `${(segment.end - segment.start) / (interval.end - interval.start) * 100}%` }}
                        title={`${value}, ${start} – ${end}`}
                        aria-label={`${value}, ${start} to ${end}`}><span>{segment.label}</span></span>
                    })}
                  </div>)}
                </div>
              </div>)}
            </div>
            <div className="forecast-night-highlights"><NightHighlights highlights={highlights[nightIndex]} timeZone={zone} showCoverageNote={nightIndex === coverageNoteIndex} /></div>
            <div className="forecast-night-frame" aria-hidden="true" />
          </article>
        })}
      </div>
    </div>
  </section>
}
