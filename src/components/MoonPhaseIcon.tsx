import { moonLitPath, moonPhaseAt } from '../domain/moon-phase'

export function MoonPhaseIcon({ instant, size = 20, className = '' }: { instant: number; size?: number; className?: string }) {
  const phase = moonPhaseAt(instant)
  const label = phase ? `${phase.name}, ${Math.round(phase.illumination * 100)}% illuminated` : 'Moon phase unavailable'
  return <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label}
    className={`moon-phase-icon ${className}`.trim()} focusable="false">
    <title>{label}</title>
    <desc>Northern Hemisphere phase schematic; the Moon's orientation in the sky varies.</desc>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" />
    {phase ? <path d={moonLitPath(phase.illumination) ?? ''} fill="currentColor"
      transform={phase.waxing ? undefined : 'translate(24 0) scale(-1 1)'} />
      : <text x="12" y="16" textAnchor="middle" fontSize="12" fill="currentColor">?</text>}
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="0.8"
      strokeOpacity="0.6" strokeDasharray={phase ? undefined : '2 2'} />
  </svg>
}
