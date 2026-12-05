# Nightly Highlights Architecture

Owner: Architect. Assessment started against main `ca1a579`; the authorized implementation and checks are recorded below.

## Boundary

Compute highlights independently of weather and recommendation ranking. `buildNightHighlights(location, night, catalog)` belongs in `src/domain/night-highlights.ts`; its deterministic tests belong beside it. Coordinator owns the curated facts in `src/data/sky-catalog.ts` and the UI integration. No additional network endpoint, credentials, account, storage migration, or dependency is required.

Use `night.astronomicalDarkIntervals` for the complete observing night, with the existing legacy fallback to `night.darkIntervals`. Do not clip highlights at the current time or remove them because forecast weather is missing. Existing green-cloud recommendations continue to use remaining darkness. The same observing date can contain events after midnight; all computed instants remain UTC epoch milliseconds and labels use the location's IANA zone.

Return explicit `ready`, `no-darkness`, and `unavailable` states. A valid night with no selected highlights is different from a failed calculation. Meteor catalog coverage is a separate status: no listed meteor shower does not establish that none exists outside the catalog's verified interval.

## Contracts

Export shared catalog types from the calculation module so data and tests share one contract:

```ts
interface SourceLink { label: string; url: string }
interface FixedTarget {
  id: string
  name: string
  raHours: number
  decDegrees: number
  kind: 'galaxy' | 'nebula' | 'cluster'
  angularSizeArcmin?: [number, number]
  equipmentNote?: string
  description?: string
  sources: SourceLink[]
}
interface MeteorShower {
  id: string
  name: string
  active: TimeInterval
  peak?: TimeInterval
  peakPrecision: 'hour' | 'day' | 'range' | 'unknown'
  radiant: { raHours: number; decDegrees: number; epoch: 'J2000' }
  sources: SourceLink[]
}
interface SkyCatalog {
  version: string
  meteorCoverage: TimeInterval
  meteors: MeteorShower[]
  deepSky: FixedTarget[]
}
```

Fixed target positions are J2000 catalog coordinates. Document that convention in the type. Validate hours in `[0,24)`, declination in `[-90,90]`, finite values, increasing interval endpoints, nonempty IDs, and safe source URLs. Keep provenance and source precision with the catalog; do not derive a year-specific meteor peak by copying last year's civil date.

Output uses a discriminated union for `planet-pair`, `deep-sky`, and `meteor-shower`. Each item has a stable ID, title, source links, computed local windows, a best local instant when one exists, and quantitative metadata appropriate to its kind. Routine standalone planet entries are omitted. Keep catalog activity and peak ranges separate from local windows. A peak overlapping the observing night is not necessarily a peak during local darkness or with the radiant above the horizon. A peak with equal start and end represents a published nominal instant; a nonzero range retains the source's uncertainty or date precision.

Represent a computed local window with `start`, `end`, and altitude context. Planet pairs also report angular separation and both altitudes at the selected instant. Deep-sky targets retain their object kind, equipment note, and angular extent. Meteor items state whether the source predicts activity or a peak and whether a usable radiant window exists. Unknown visibility must never become a positive observing claim.

## Calculation

Use the installed Astronomy Engine 2.1.19. Its [`Equator`](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Equator) supports topocentric positions of date; pass those coordinates to `Horizon`. Use the same geometric altitude convention throughout local selection and label the thresholds as planning defaults. Obstructions, terrain, actual atmospheric refraction, sky brightness, and detection are not modeled.

For fixed J2000 targets, form an equatorial vector, apply [`Rotation_EQJ_EQD`](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Rotation_EQJ_EQD), recover equatorial coordinates, then calculate the local horizon position. Do not pass J2000 RA/Dec directly into `Horizon`. Avoid `DefineStar`: its eight mutable global slots retain assignments, which can create cross-target and concurrent-render coupling. Catalog nebulae and galaxies need no guessed distance or stellar parallax.

Compute each distinct position once per sampled instant and reuse it across pair combinations. Evaluate the Moon, Mercury, Venus, Mars, Jupiter, and Saturn. A close pair requires both bodies at least 10 degrees high and topocentric separation no greater than 5 degrees during astronomical darkness. Return all qualifying pairs rather than truncating a grouping. Call this a calculated close pair; do not call an arbitrary grouping a rare alignment or claim an exact conjunction maximum.

Coordinator accepted technical defaults of 30 degrees altitude and 30 minutes for deep-sky targets, and a radiant altitude of 20 degrees for at least 30 minutes for meteor planning. A meteor radiant is not the position where every meteor will appear, and catalog peak rates are not predicted local counts. Wide-field meteor watching and deep-sky telescope imaging require different equipment labels. Researcher found that the IMO calendar's explicit J2000 label applies to solar longitude; treating its rounded near-peak radiant as J2000 is an adopted approximation. The UI must preserve the approximate near-peak radiant qualification. Meteor windows are clipped to verified catalog coverage; expired annual data cannot produce a new-year event claim.

The implementation samples every 2.5 minutes, then refines threshold crossings to within 30 seconds and returns boundaries on the qualifying side. It includes each darkness endpoint and never joins windows across daylight. A sampled minimum is the closest sampled approach during the local window, not proof of the global event's exact closest approach. Very brief threshold events between samples may be omitted. Deep-sky and meteor windows shorter than 30 minutes are excluded. The two deep-sky picks rank by highest sampled altitude with a stable ID tie-break; there is no fabricated daily rotation.

Memoize by observing location, full darkness bounds, catalog version, and calculation version. Do not rerun the complete seven-night calculation on the App's minute clock tick, horizontal scroll, theme change, or favorite toggles. Use the observing-night dates rather than a newly allocated `Night[]` object as the stable input key. Keep no unbounded global location cache.

## Source and Equipment Rules

The initial catalog is curated source data bundled with the app. Each informational link must directly support the associated object, shower, or equipment claim. Allow only reviewed HTTPS URLs, reject credentials and executable schemes, and render ordinary links without raw HTML. Opening a link must not change local forecast data.

Researcher owns verification of current meteor tables, radiant conventions, object coordinates, angular sizes, and Vespera II specifications. A field-of-view fit is a framing estimate, not a promise that a target can be imaged well. Store an explicit mosaic or partial-frame note when source-backed dimensions exceed the selected field. Surface brightness, exposure, filters, Moon separation, and local light pollution prevent angular fit alone from establishing suitability.

Moon phase events can be added using a validated exact phase search and darkness intersection. Eclipse support requires a separate contact-time and local visibility contract; do not infer a locally visible eclipse from a global calendar entry. Solar daytime events are outside this night-only feature.

## Acceptance Checks

- Preserve the exact forecast recommendation output before and after highlight computation; no mutation of `Night`, rows, windows, or catalog objects.
- Cover after-midnight attribution, year boundaries, observing zones different from the host, 23/25-hour DST nights, and multiple darkness intervals.
- Cover no astronomical darkness, failed calculations, circumpolar targets, targets that never reach the altitude threshold, and missing weather with valid astronomical highlights.
- Compare a fixed-target position against an independently sourced known case; verify precession is applied and RA hours are converted to degrees only where required.
- A pair with one member below 10 degrees cannot appear. Verify threshold crossings, angular wrap near 0/360 degrees, and absence of fabricated alignment when no pair qualifies.
- Distinguish meteor activity from peak overlap; test peaks in daylight, radiant below the horizon, source ranges spanning New Year, and dates outside catalog coverage.
- Check safe-link validation, deterministic ordering, finite metadata, window containment, and bounds on calculation work. Record an actual seven-night runtime measurement before claiming acceptable browser performance.
- Verify the UI at desktop and narrow widths through Designer and QA. Source review or this proposal does not establish runtime or browser acceptance.

## Assessment Evidence and Open Work

Architect inspected current types, astronomy and recommendation calculations, observing-time helpers, App's minute refresh, and the forecast table's shared scroll structure. The existing full-night interval contract supports the feature without changing weather-provider or storage boundaries. The installed Astronomy Engine declaration file and official reference support the coordinate paths described above.

Architect implemented `src/domain/night-highlights.ts` and its adjacent test suite. Eleven focused tests pass under Node 24. They cover nonmutation and missing weather, coordinate precession, valid empty and unavailable states, DST, split dark intervals, invalid coordinates and source links, nominal and daylight meteor peaks, invisible radiants, New Year catalog expiration, and actual locally visible pairs. The fixed-target precession comparison uses the engine's separate fixed-star path, which is a regression check rather than an independent external ephemeris.

An independent NASA JPL Horizons probe supplies the Moon/Jupiter fixture. The [Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html) request used observer ephemerides, `CENTER='coord@399'`, `SITE_COORD='-89.4012,43.0731,0'`, targets 301 and 599, `QUANTITIES='2,4'`, `APPARENT='AIRLESS'`, and degree output at 2026-12-27 11:40 UTC. Retrieved December 4, 2026, the Moon's apparent RA/Dec were 145.49606/12.90166 degrees and altitude 46.716271 degrees; Jupiter's were 149.22814/13.47568 degrees and altitude 49.401749 degrees. Horizons marked the instant as night. The test checks both computed altitudes and the angular separation derived from those independent coordinates within 0.01 degree. This validates a local dark-window sample, not an exact global conjunction time.

A real-catalog Node 24 benchmark calculated all seven Madison nights beginning December 4 with 12 deep-sky targets and 25 meteor records in 213 ms on the first run and 170, 169, and 162 ms on successive runs. These are local desktop measurements, not phone-browser performance evidence. The per-night planet-position cache is bounded by the calculation and released afterward. Coordinator owns memoization at UI integration and browser verification; no application ranking or weather modules were edited for highlights.
