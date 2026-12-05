# Automatic Astronomy Catalog Architecture

Owner: Architect. This record separates the agreed boundary from implementation evidence.

## Agreed Boundary

Keep astronomical calculation in the existing browser domain layer. Add one exact same-origin GET route, `/api/astronomy/catalog`, that returns a normalized `SkyCatalog` inside a versioned response with per-source provenance and availability. The Worker and local Node adapter must route this path to the same portable Web API handler before dispatching NWS routes. No visitor-supplied URL, coordinates, credentials, account, database, or telescope connection is needed.

The server imports only fixed reviewed OpenNGC and IMO sources. Parse them as data; never execute HTML, scripts, formulas, or external instructions. Bound fetch duration, streamed response bytes, record count, field length, parser work, cache size, and concurrent refreshes. Keep the existing manual-redirect policy or explicitly validate any approved redirect destination. An unexpected redirect must not turn the importer into a generic proxy.

Refresh OpenNGC and IMO independently. A failed source refresh must not discard a healthy source. Retain validated last-good data in the isolate, then fall back to a bundled validated snapshot when necessary. A new isolate or deployment can lose opportunistic cache state; do not describe it as persistent or globally coordinated. Preserve original timestamps when serving fallback data.

## Data Contract

`src/domain/catalog-sources.ts` exports `CatalogResponse` with `schemaVersion: 1`, `catalog: SkyCatalog`, and `sources: CatalogSource[]`. Source metadata uses `id`, `status` (`live`, `cached`, `bundled`, or `unavailable`), `sourceUrl`, optional `license` and `sourceVersion`, nullable `fetchedAt` and `checkedAt`, `stale`, `coverage`, and `recordCount`. A 304 check advances `checkedAt` without changing `fetchedAt`. OpenNGC versions use both upstream ETags when available, otherwise a content SHA-256; fallback data retains its recorded content hash.

Keep the current UTC epoch, observing-date, and J2000 coordinate conventions. `FixedTarget` can add optional magnitude data. Use V-band values consistently, or retain the band if another measurement is used; do not silently compare unlike bands. Normalize OpenNGC object types conservatively and omit duplicate/non-object records. Unknown coordinates cannot become zero. Missing dimensions or magnitude remain unknown rather than zero size or artificial brightness.

`MeteorShower.radiant` may be absent when a published profile does not supply coordinates. Preserve the sourced activity and peak while returning unavailable local radiant visibility. Do not invent coordinates or discard a valid shower solely because the radiant is missing. Assign annual dates only when the source establishes the year or season. A recurring typical peak date does not become a precise annual maximum.

Add optional `meteorCoverageIntervals` to represent disjoint applicable intervals. The legacy single `meteorCoverage` field must not be treated as evidence that gaps are covered. Catalog applicability describes the selected imported profiles, not an exhaustive list of all showers. A parser layout failure is not a valid empty catalog. Keep last-good records when structural validation fails.

The [OpenNGC project](https://github.com/mattiaverga/OpenNGC) identifies its data license as CC BY-SA 4.0. Preserve author attribution, the license, the imported commit/version, and transformation provenance with the bundled and normalized data. Keep data provenance separate from application authorship. Object aliases and addendum records need deterministic deduplication so the same object cannot occupy both selected slots.

## Bounded Target Selection

Do not send thousands of objects through the current dense per-night scan. First reject unsupported object types and malformed coordinates. Apply explicit size/brightness suitability defaults with honest treatment of unknown values. Use a maximum-altitude bound based on location latitude and precessed declination to remove objects that cannot reach the required altitude. A coarse altitude calculation can then select a bounded shortlist for the existing Astronomy Engine scan and threshold refinement.

Cache shared coordinate transforms per instant rather than recomputing them for every object. Keep the shortlist size and work bounds in constants and measure seven-night performance with the full imported catalog. Selection is a useful subset, not a claim that all visible deep-sky objects have been evaluated with identical precision. Preserve deterministic order and stable IDs across source refreshes.

## Weather and Moon Context

Target selection prefers overlap with known green forecast windows, but must not change `buildForecast`, its two-hour rule, or its cloud-only ranking. Missing weather is unknown context, not clear sky. The selected Moon preference is overlap with known Moon-below-horizon intervals. It does not claim to model scattered moonlight or infer visibility from Moon brightness alone. Any numeric score is a documented planning heuristic, not an observing-quality percentage or a guarantee of telescope performance.

The inspected implementation shortlists at most 48 objects after a coarse 30-minute spherical-altitude scan, a latitude-based maximum-altitude safety bound of 28 degrees, and V magnitude no fainter than 12 when known. Angular extents from 2 through 150 arcminutes receive a preference. The existing precise scan still requires 30 minutes above 30 degrees. The final score is four times green-overlap minutes, plus one quarter of Moon-below-horizon overlap minutes, plus maximum altitude, plus twice `(12 - V)`. Unknown V uses 12 only inside this ranking expression; the published magnitude remains unknown. The coarse screen deliberately uses an approximate direction; the detailed calculation still applies J2000 precession.

The existing highlight memo depends only on location, dates, and full darkness. Coordinator selected recalculation when compact green or Moon-below-horizon intervals change. Merge adjacent equivalent intervals before serializing them: weather rows split at the current instant every minute, so raw row boundaries would otherwise cause unnecessary rescans. Catalog version/content must also invalidate stale calculations. Theme changes, horizontal scrolling, and unrelated preferences must not cause a full catalog scan. Measure the selected behavior with the actual imported catalog rather than relying on the earlier twelve-object benchmark.

## Required Verification

- Verify the same endpoint and failure behavior through both local Node and built Worker adapters. Existing NWS and static asset routing must remain unchanged.
- Test fixed destinations, rejected redirects/queries, size and timeout limits, malformed CSV/HTML, layout changes, invalid dates and coordinates, duplicate IDs, and source failures independently.
- Test cache reuse, concurrent-request deduplication, expiration, last-good and bundled fallbacks, timestamp preservation, source attribution, and parser failure without silent empty replacement.
- Test optional radiants, year boundaries, disjoint coverage, recurring versus dated peak precision, and absence of extrapolated annual meteor predictions.
- Test target prefilter boundaries, magnitude/size unknowns, southern and circumpolar targets, deterministic top picks, unchanged weather recommendations, and ranking refresh after new green-window inputs.
- Measure the full-catalog seven-night calculation and payload/build size. Desktop timings do not establish physical phone performance.
- Verify loading and fallback source states in the real desktop and narrow UI. Import availability and successful parsing are separate from astronomical accuracy and hosted acceptance.

## Current Evidence

Architect inspected the implemented sky model, highlight hook, Node and Worker dispatch, catalog service, import parsers, fallback snapshot, and target selector. The astronomy route now precedes NWS dispatch in both adapters. The hook fetches the response independently of weather and memoizes calculation with catalog content and coalesced green/Moon-below-horizon inputs.

The runtime handler makes at most one refresh attempt per day per isolate, sharing one pending refresh. OpenNGC and IMO fail independently. Download limits are 5,000,000 bytes for the main catalog, 300,000 for the addendum, and 1,000,000 for the IMO page, with a 12-second timeout and no redirect following. Successful API responses and browser service entries cache for one hour. The browser checks on enable/app refresh, on return to the foreground and hourly while visible. It does not run a scheduler while closed. The server limits returned meteor facts to activity overlapping the next eight days.

The inspected fallback has 12,094 normalized targets and two meteor profiles, fetched on December 5, 2026. Its OpenNGC content SHA-256 is `6004014c83ab3328d2b40ec0601b08eb4266e2c253e9cf69126eb539446e9d31`; its IMO edition is `2026-11-30`. The snapshot is a release fallback, not perpetual coverage. Source HTML is decoded as a bounded reference table rather than executed. New `date-range` peak precision preserves source calendar dates without invented clock times. Missing radiant coordinates explicitly retain unavailable visibility.

Review found and the implementing owners corrected two semantic issues: date-only meteor peaks previously entered the clock-time renderer, and partial meteor coverage needed interval union/intersection rather than dropping partially covered windows. Developer also corrected absent-ETag version fallback and 304 timestamp preservation. Architect's documentation diff passes whitespace checks; no independent runtime test run is claimed for this documentation pass. Developer reported parser/handler tests and a live endpoint probe; Coordinator and QA own final tests, larger-catalog timing, real-browser checks, and publication evidence.
