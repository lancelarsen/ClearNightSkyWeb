import type { NightHighlights as Highlights } from '../domain/night-highlights'
import { HighlightList } from './HighlightList'
import './NightHighlights.css'

export function NightHighlights({ highlights, timeZone, showCoverageNote = false, hasSharedHighlights = false }: {
  highlights: Highlights
  timeZone: string
  showCoverageNote?: boolean
  hasSharedHighlights?: boolean
}) {
  if (highlights.status === 'no-darkness') return null
  const coverageNote = showCoverageNote && highlights.meteorCoverage !== 'covered'
  if (highlights.status === 'ready' && !highlights.items.length && !coverageNote && !highlights.warnings.length) return null
  return <section className="night-highlights" aria-label={`Sky Highlights for ${highlights.nightDate}`}>
    {highlights.items.length > 0 && <HighlightList entries={highlights.items.map(item => ({ item }))} timeZone={timeZone} />}
    {(highlights.status === 'unavailable' || highlights.warnings.length > 0) && <p className="night-highlights-status">{highlights.items.length || hasSharedHighlights ? 'Some sky highlights are unavailable.' : 'Sky highlights are unavailable for this night.'}</p>}
    {coverageNote && <p className="night-highlights-status">{highlights.meteorCoverage === 'partial' ? 'Meteor shower coverage is incomplete for these dates.' : 'Meteor shower information is unavailable for these dates.'} Other listed targets are calculated for your location.</p>}
  </section>
}
