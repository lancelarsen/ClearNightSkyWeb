import { ChevronDown, Star } from 'lucide-react'
import type { SharedHighlight } from '../domain/shared-highlights'
import { HighlightList } from './HighlightList'
import './NightHighlights.css'
import './SharedHighlights.css'

export function SharedHighlights({ highlights, timeZone }: { highlights: SharedHighlight[]; timeZone: string }) {
  if (!highlights.length) return null
  return <details className="shared-highlights">
    <summary><Star size={17} aria-hidden="true" /><span>Highlights Across All Days</span><span className="shared-highlights-count">{highlights.length}</span><ChevronDown size={17} className="shared-highlights-chevron" aria-hidden="true" /></summary>
    <div className="night-highlights shared-highlights-content"><HighlightList entries={highlights} timeZone={timeZone} /></div>
  </details>
}
