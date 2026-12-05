import { useMemo } from 'react'
import { skyCatalog } from '../data/sky-catalog'
import { buildNightHighlights } from '../domain/night-highlights'
import { groupNightHighlights } from '../domain/shared-highlights'
import type { Location, Night } from '../domain/types'

export function useNightHighlights(nights: Night[], location: Location | null) {
  // Weather refreshes and the minute clock replace Night objects without changing the sky.
  const skyRequest = location ? JSON.stringify({ latitude: location.latitude, longitude: location.longitude, timeZone: location.timeZone,
    nights: nights.map(night => ({ date: night.date, darkness: night.darkness, darkIntervals: night.astronomicalDarkIntervals ?? night.darkIntervals })) }) : null
  return useMemo(() => {
    if (!skyRequest) return { shared: [], nights: [] }
    const request = JSON.parse(skyRequest) as Pick<Location, 'latitude' | 'longitude' | 'timeZone'> & {
      nights: Pick<Night, 'date' | 'darkness' | 'darkIntervals'>[]
    }
    return groupNightHighlights(request.nights.map(night => buildNightHighlights(request, night, skyCatalog)))
  }, [skyRequest])
}
