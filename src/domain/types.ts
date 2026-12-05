/** Every timestamp in this domain is UTC epoch milliseconds, never host-local time. */
export interface Location {
  id: string
  name: string
  latitude: number
  longitude: number
  timeZone: string
}

export interface TimeInterval { start: number; end: number }

export interface WeatherInterval extends TimeInterval {
  cloudCover: number | null
  temperatureC: number | null
  windSpeedKmh: number | null
  /** Probability of precipitation, 0..100. Absent legacy inputs mean unknown. */
  precipitationProbability?: number | null
}

export interface Forecast {
  location: Location
  intervals: WeatherInterval[]
  issuedAt: number
  fetchedAt: number
  source: 'NWS'
}

export interface MoonConditions {
  /** Illuminated fraction, 0..1. */
  illumination: number
  /** Geometric center altitude in degrees, without refraction. */
  altitude: number
}

export interface ForecastRow extends WeatherInterval {
  isDark: boolean
  moonAltitude: number | null
  moonIllumination: number | null
  isDarker: boolean
}

export interface ViewingWindow extends TimeInterval {
  nightDate: string
  durationMinutes: number
  meanCloudCover: number
  /** 0..1 mean illuminated Moon altitude contribution. */
  moonlightPenalty: number
  /** Lower is better. This is an internal heuristic, not an observing-quality percentage. */
  score: number
  kind: 'good' | 'shorter' | 'less-clear'
}

export type DarknessStatus = 'normal' | 'continuous' | 'none' | 'unavailable'

export interface MoonHorizonInterval extends TimeInterval { aboveHorizon: boolean | null }
export interface MoonEvent { time: number; type: 'rise' | 'set' }
export interface MoonTimeline { moonHorizonIntervals: MoonHorizonInterval[]; moonEvents: MoonEvent[] }

export interface Night extends TimeInterval, MoonTimeline {
  /** Observing-location evening date, YYYY-MM-DD. */
  date: string
  darkness: DarknessStatus
  /** Full astronomical darkness before elapsed-time clipping; absent in legacy inputs. */
  astronomicalDarkIntervals?: TimeInterval[]
  /** Remaining astronomical darkness used for recommendations and coverage. */
  darkIntervals: TimeInterval[]
  /** Full-night display rows, including any available elapsed weather. */
  rows: ForecastRow[]
  windows: ViewingWindow[]
  darkerWindows: ViewingWindow[]
  bestWindow: ViewingWindow | null
  alternatives: ViewingWindow[]
  coverage: 'complete' | 'partial' | 'missing'
  /** Representative illuminated fraction near the middle of this observing night. */
  moonIllumination: number | null
}

export interface ForecastOutlook {
  nights: Night[]
  bestWindow: ViewingWindow | null
  goodNights: Night[]
  alternatives: ViewingWindow[]
}

export interface ValueInterval extends TimeInterval { value: number | null }
