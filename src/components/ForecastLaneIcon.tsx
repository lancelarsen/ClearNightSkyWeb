export type ForecastMetric = 'Cloud' | 'Temp' | 'Wind' | 'Precip' | 'Moon'

const names: Record<ForecastMetric, string> = {
  Cloud: 'Cloud Cover',
  Temp: 'Temperature',
  Wind: 'Wind Speed',
  Precip: 'Precipitation Probability',
  Moon: 'Moon Rise and Set',
}

/** Selected comparison options: Cloud 1, Temp 1, Wind 1, Precip 1, Moon 2. */
export function ForecastLaneIcon({ metric }: { metric: ForecastMetric }) {
  const name = names[metric]
  return <span className="forecast-lane-icon" role="img" aria-label={name} title={name}>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {metric === 'Cloud' && <path d="M6 19a4.5 4.5 0 0 1-.4-9A6.6 6.6 0 0 1 18.4 10 4.5 4.5 0 0 1 18 19Z" />}
      {metric === 'Temp' && <><path d="M9 14.4V5a3 3 0 0 1 6 0v9.4a5 5 0 1 1-6 0Z" /><path d="M12 6v10" /><circle cx="12" cy="18" r="1.7" fill="currentColor" stroke="none" /></>}
      {metric === 'Wind' && <><path d="M2 9c4-3 7 0 12-1 3-.6 3-5 0-5-1.6 0-2.4 1.1-2.1 2.4" /><path d="M2 13c5-3 10 1 16-1 4-1.3 3-6-0.2-5.5-1.1.2-1.7 1.1-1.4 2.1" /><path d="M2 17c4-3 7-1 12-1 4 0 3.4 5-.1 4.4-1.2-.2-1.8-1.2-1.4-2.2" /></>}
      {metric === 'Precip' && <path d="M12 2C9 6.2 5 11.4 5 15a7 7 0 0 0 14 0c0-3.6-4-8.8-7-13Z" />}
      {metric === 'Moon' && <><path d="M12.3 1.2a5.4 5.4 0 1 0 4.4 8.8 5.4 5.4 0 0 1-4.4-8.8Z" fill="currentColor" stroke="none" /><path d="M2 16q10-6 20 0M12 17.5V22m-3-3 3 3 3-3" strokeWidth="1.8" /></>}
    </svg>
  </span>
}
