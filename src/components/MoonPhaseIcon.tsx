import { useId } from 'react'
import { moonLitPath, moonPhaseAt } from '../domain/moon-phase'
import './MoonPhaseIcon.css'

export function MoonPhaseIcon({ instant, size = 20, className = '' }: { instant: number; size?: number; className?: string }) {
  const phase = moonPhaseAt(instant)
  const id = useId()
  const label = phase ? `${phase.name}, ${Math.round(phase.illumination * 100)}% illuminated` : 'Moon phase unavailable'
  return <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label}
    className={`moon-phase-icon ${className}`.trim()} focusable="false">
    <title>{label}</title>
    <desc>Northern Hemisphere phase schematic; the Moon's orientation in the sky varies.</desc>
    <defs><clipPath id={`${id}-lit`}><path d={phase ? moonLitPath(phase.illumination) ?? '' : ''}
      transform={phase?.waxing ? undefined : 'translate(24 0) scale(-1 1)'} /></clipPath></defs>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.08" />
    {phase ? <>
      <image className="moon-texture" href="/icons/moon-surface.webp" x="3" y="3" width="18" height="18" opacity=".12" />
      <g clipPath={`url(#${id}-lit)`} className="moon-surface">
        <image className="moon-texture" href="/icons/moon-surface.webp" x="3" y="3" width="18" height="18" />
      </g>
    </> : <text x="12" y="16" textAnchor="middle" fontSize="12" fill="currentColor">?</text>}
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="0.35"
      strokeOpacity="0.4" strokeDasharray={phase ? undefined : '2 2'} />
  </svg>
}
