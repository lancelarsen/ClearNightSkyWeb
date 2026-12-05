# Architecture

Owner: Architect.

## Starting Approach

The application uses React, TypeScript, and Vite, with versions pinned in package.json and the lockfile. The browser owns presentation, normalized forecast calculations, and device preferences. A minimal same-origin service identifies NWS requests because browsers do not reliably retain a custom User-Agent header. Its Web Request/Response handler runs through a Node wrapper locally and a Cloudflare Worker in Codex Sites. Open-Meteo place search remains a direct browser request. See [API](API.md) for the verified provider contract and caching limits.

Separate presentation components, forecast and geocoding adapters, astronomy calculations, interval normalization, and viewing-window selection. Pure calculations should accept explicit coordinates, instants, and time zone context. Keep provider payloads out of presentation components.

NWS is the initial reference provider for US coverage. Resolve point metadata and use grid time series for numerical sky cover; the old specification's hourly endpoint alone is not a sufficient sky-cover contract. See [API](API.md).

## Correctness Boundaries

Use absolute instants internally and the observing location's IANA time zone for night grouping and labels. Never silently substitute the browser time zone or New York. Missing time-zone metadata needs an explicit unresolved state or a verified resolution strategy.

Represent no astronomical darkness, continuous darkness, and unavailable calculations separately. Do not relabel nautical or civil twilight as astronomical darkness. Unknown forecast values are not clear skies.

The NWS proxy and automatic astronomy catalog are separate server boundaries; neither adds accounts or a database. Both use fixed upstream destinations and bounded inputs and downloads. The user has authorized public Codex Sites hosting and the clearnightsky.ailabs.com domain. Implementation and successful deployment remain separate evidence; the deployment handoff records actual publication state.

## Hosting Adapter

server/nws.ts exports createNwsHandler, a factory with independent bounded cache and pending-request state, using only Web APIs. server/astronomy.ts exports createAstronomyHandler for the fixed catalog route. server/api.ts adapts local Node HTTP requests to these handlers. server/worker.ts exports createWorker, which combines the same API routes with a build-time map of exact asset paths, raw text or explicitly base64-encoded binary bodies, and content types. The portable handlers do not require Node APIs, a runtime filesystem, secret, database, or asset binding.

The Sites build embeds the existing Vite HTML, JavaScript, CSS, SVG, and image outputs into a Worker ES module at dist/server/index.js. It default-exports an object with fetch, matching the [Cloudflare Worker handler contract](https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/). Unknown asset paths return 404; hashed Vite assets are immutable, while the HTML entry uses `Cache-Control: no-store`. HEAD serves asset headers without a body. This preserves the approved client design and calculations rather than migrating frameworks.

The [Worker memory limit](https://developers.cloudflare.com/workers/platform/limits/) is 128 MB per isolate. The adapter therefore limits distinct pending upstream requests to four and cached response text to a conservative 12 MB estimate, with a separate 128-entry limit. Cache and concurrency state are per handler/isolate, not globally coordinated. A new deployment or isolate may start cold; these limits are not application-wide rate quotas.

## Domain Implementation

The shared contracts are in src/domain/types.ts. The service adapter produces a Forecast containing a confirmed Location, absolute weather intervals, NWS issue time, and fetch time. src/domain/intervals.ts parses offset-bearing ISO intervals and fixed-duration days/hours/minutes/seconds. Conflicting overlaps become unknown; comfort-only series never extend the cloud forecast horizon.

src/domain/time.ts resolves every observing date's local noon independently through its IANA time zone. Noon-to-noon boundaries span 23 or 25 hours at DST transitions. After-midnight hours belong to the preceding evening while darkness remains; the next seven nights start with the current evening after dawn. Recommendations are clipped to the requested current instant.

src/domain/astronomy.ts uses Astronomy Engine 2.1.19. Its [SearchAltitude contract](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#SearchAltitude) supports geometric solar altitude -18 degrees, matching the [USNO astronomical-twilight definition](https://aa.usno.navy.mil/faq/RST_defs). Moon altitude is geometric center altitude and illumination is an illuminated fraction. Solar boundaries, Moon horizon crossings, illumination-threshold crossings, weather boundaries, and hour boundaries split the calculation intervals. No twilight fallback or manufactured Moon value is used when calculations are unavailable.

The Moon display separately uses Astronomy Engine SearchRiseSet for apparent upper-limb crossings with standard atmospheric refraction. It computes the initial above/below state and events independently of weather availability. Event labels are clipped to the displayed dark interval. These conventional rise/set times do not replace geometric center-altitude transitions or the illumination threshold used by the existing darker-window heuristic.

## Recommendation Rules

Candidates require at least 120 continuous minutes of remaining astronomical darkness with known cloud cover from 0% through 10% throughout. The table uses the same cutoff for its green band. Missing cloud cover, gaps, and higher cloud cover break a run. The calculation retains separate lunar context when available.

Rank maximal runs by duration-weighted mean cloud cover, then longer duration, then earlier start. The header takes one top window per qualifying observing night and displays the list in rank order. The main forecast remains in date order. Moon illumination is context alongside the windows and under each night's phase. Recommendations with after-midnight hours retain the observing date.

"No Excellent Viewing Windows This Week" applies when nighttime coverage exists but nothing qualifies. Separate messages cover unavailable nighttime data and a week without astronomical darkness.

## Nightly Sky Highlights

`src/domain/night-highlights.ts` calculates visibility from full astronomical darkness, absolute UTC instants, and the selected observing location. Deep-sky target ordering can use known weather and Moon context; it never changes the separate green-window recommendation rules. The presentation keeps after-midnight times under the evening date. `GET /api/astronomy/catalog` supplies normalized source data without an account or telescope connection.

The automatic IMO importer supplies selected published shower profiles for the observing horizon. Activity does not imply a peak, and date-only peak nights do not become exact times. A local radiant window requires verified coordinates and at least 30 minutes above 20 degrees. The current page does not establish a radiant coordinate epoch, so imported profiles retain activity with unavailable local visibility. Disjoint source applicability is preserved; an uncovered date does not mean no meteor showers exist. Other independent calculations remain usable.

Close pairs include the Moon and five bright planets, require topocentric separation at most 5 degrees with both above 10 degrees, and report all qualifying pairs. They are calculated close pairings, not claims of a rare alignment or the exact global conjunction. Deep-sky targets come from supported OpenNGC objects and use precessed J2000 coordinates for detailed visibility. `src/domain/target-selection.ts` first makes a cheap shortlist of at most 48 targets using approximate 30-minute altitude samples, a conservative 28-degree maximum-altitude screen, known V magnitude no fainter than 12, and the same instrument suitability and continuous-session ordering used for final picks. Unknown magnitude remains eligible. This bounded shortlist is not an exhaustive precision scan of the catalog.

Detailed deep-sky windows require at least 30 minutes above 30 degrees. `src/domain/vespera-suitability.ts` assesses both angular dimensions against Vespera II native and mosaic frames with a 10% reserve, labels compact targets, and derives an explicitly approximate average V-band surface brightness for galaxies only. Oversized targets are excluded from normal whole-object picks; missing size or magnitude remains unknown. Native framing is a candidate fit that requires an orientation check, not a promise of image quality.

`src/domain/target-selection.ts` selects one continuous session: intersect full astronomical visibility with known green-cloud intervals and require at least 30 uninterrupted minutes, otherwise retain an astronomical session with uncertain weather. Session selection prefers duration, then known Moon-below-horizon minutes, then earlier start. Final target ordering prefers a qualifying clear session, suitability tier, native before mosaic framing, comfortable before compact scale, higher imaging-value heuristic, longer session, more Moon-below-horizon time, higher sampled altitude, then stable ID. Imaging value combines the capped geometric-mean angular footprint with known V brightness: `min(60, sqrt(major * minor)) + 2 * max(0, 12 - V)`, using arcminute axes. Missing valid axes or V produces null and no ranking bonus. This is an uncalibrated preference for useful image extent and brightness, never a quality percentage. The two selected targets retain complete visibility windows; `bestTime` and maximum altitude describe the selected session. Disconnected clear fragments never add up to a clear session. These planning heuristics do not model exposure, scattered moonlight, filters, local obstruction, or light pollution. See the [suitability contract](.thoth/changes/vespera-suitability/architecture.md).
Detailed calculations sample every 2.5 minutes, refine threshold crossings to within 30 seconds, and never bridge separate darkness intervals. Very brief events between samples can be missed. Memoization follows stable full-night astronomy inputs, catalog data, and coalesced green/Moon-below-horizon intervals. Relevant source or weather changes can recalculate target picks; a minute-clock split of unchanged conditions does not. The [initial architecture handoff](.thoth/changes/nightly-highlights/architecture.md) records the independent JPL reference; the [automatic-catalog handoff](.thoth/changes/automatic-astronomy/architecture.md) records the larger-catalog boundary and validation.

`useNightHighlights` calculates the full forecast once for both the header and table. `groupNightHighlights` moves an identity into the shared disclosure only when it occurs on every displayed night, with at least two nights and all results ready. It preserves each occurrence's local viewing data and leaves distinct items, coverage states, and calculation warnings on their dates. Forecast rows join results by observing date rather than array position. Shared identity never implies identical viewing times, separation, or visibility.

## Calculation Evidence

The domain tests cover 119/120/121-minute boundaries, gaps and nulls, interval overlaps, fractional cloud thresholds, deterministic ranking, comfort-independent scores, seven-night selection, elapsed-time clipping, incomplete coverage, DST, polar darkness, and explicit unknown astronomy. A USNO astronomical-twilight table independently supplies Madison's December 1, 2026 dusk at 18:05 CST and December 2 dawn at 05:29 CST; calculated boundaries agree within the table's minute precision. NASA's published lunar and solar eclipse cases independently verify near-full and near-new Moon fractions. These checks verify calculation behavior, not the UI or live forecast accuracy.
