# Architecture

Owner: Architect.

## Starting Approach

The application uses React, TypeScript, and Vite, with versions pinned in package.json and the lockfile. The browser owns presentation, normalized forecast calculations, and device preferences. A minimal same-origin Node service identifies NWS requests because browsers do not reliably retain a custom User-Agent header. Open-Meteo place search remains a direct browser request. See [API](API.md) for the verified provider contract and caching limits.

Separate presentation components, forecast and geocoding adapters, astronomy calculations, interval normalization, and viewing-window selection. Pure calculations should accept explicit coordinates, instants, and time zone context. Keep provider payloads out of presentation components.

NWS is the initial reference provider for US coverage. Resolve point metadata and use grid time series for numerical sky cover; the old specification's hourly endpoint alone is not a sufficient sky-cover contract. See [API](API.md).

## Correctness Boundaries

Use absolute instants internally and the observing location's IANA time zone for night grouping and labels. Never silently substitute the browser time zone or New York. Missing time-zone metadata needs an explicit unresolved state or a verified resolution strategy.

Represent no astronomical darkness, continuous darkness, and unavailable calculations separately. Do not relabel nautical or civil twilight as astronomical darkness. Unknown forecast values are not clear skies.

The NWS proxy is the only server boundary; it does not add accounts or a database. Security reviews its fixed upstream destinations, input bounds, request identification, and errors before acceptance. No public hosting or deployment is implied by the local implementation.

## Domain Implementation

The shared contracts are in src/domain/types.ts. The service adapter produces a Forecast containing a confirmed Location, absolute weather intervals, NWS issue time, and fetch time. src/domain/intervals.ts parses offset-bearing ISO intervals and fixed-duration days/hours/minutes/seconds. Conflicting overlaps become unknown; comfort-only series never extend the cloud forecast horizon.

src/domain/time.ts resolves every observing date's local noon independently through its IANA time zone. Noon-to-noon boundaries span 23 or 25 hours at DST transitions. After-midnight hours belong to the preceding evening while darkness remains; the next seven nights start with the current evening after dawn. Recommendations are clipped to the requested current instant.

src/domain/astronomy.ts uses Astronomy Engine 2.1.19. Its [SearchAltitude contract](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#SearchAltitude) supports geometric solar altitude -18 degrees, matching the [USNO astronomical-twilight definition](https://aa.usno.navy.mil/faq/RST_defs). Moon altitude is geometric center altitude and illumination is an illuminated fraction. Solar boundaries, Moon horizon crossings, illumination-threshold crossings, weather boundaries, and hour boundaries split the calculation intervals. No twilight fallback or manufactured Moon value is used when calculations are unavailable.

## Recommendation Rules

These are reversible technical defaults, not user-approved numerical scoring: general candidates require cloud cover at most 25% and at least 120 continuous minutes during astronomical darkness. Missing clouds or astronomical values break continuity. Clear bright-moon nights remain eligible. Separate darker windows require cloud cover at most 10% and either the Moon center below the horizon or illumination below 25%; these also require 120 minutes.

Rank maximal continuous windows by duration-weighted mean cloud percentage plus ten times the duration-weighted Moon contribution. That contribution is illumination multiplied by the positive sine of Moon altitude, or zero when below the horizon. Lower scores rank first; ties prefer longer windows and then earlier starts. Temperature and wind do not enter the score. This internal heuristic is not an observing-quality percentage or a model of seeing, transparency, or safety.

When no good window exists, alternatives require at least 30 minutes with cloud cover at most 50%, still during actual astronomical darkness. Clear windows below two hours are labeled shorter; windows exceeding the general cloud threshold are labeled less-clear. Missing or more-obscured data does not create an alternative. The UI retains the exact "No Good Nights Forecast" state and does not promote alternatives to good nights.

## Calculation Evidence

The domain tests cover 119/120/121-minute boundaries, gaps and nulls, interval overlaps, fractional cloud thresholds, deterministic ranking, comfort-independent scores, seven-night selection, elapsed-time clipping, incomplete coverage, DST, polar darkness, and explicit unknown astronomy. A USNO astronomical-twilight table independently supplies Madison's December 1, 2026 dusk at 18:05 CST and December 2 dawn at 05:29 CST; calculated boundaries agree within the table's minute precision. NASA's published lunar and solar eclipse cases independently verify near-full and near-new Moon fractions. These checks verify calculation behavior, not the UI or live forecast accuracy.
