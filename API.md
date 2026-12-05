# API

Owner: Architect.

## Forecast Boundary

Lance selected US-only coverage with the National Weather Service as the sole weather provider during the project interview. Geocoding resolves place names and is a separate decision from weather sourcing.

The reference implementations use https://api.weather.gov. Resolve point metadata from /points/{latitude},{longitude}, then follow the returned forecastGridData URL for skyCover, temperature, windSpeed, and probabilityOfPrecipitation time series. Hourly summaries may supplement this data; do not infer cloud-cover percentages from short forecast prose.

On December 1, 2026, live Madison point and grid requests succeeded. The grid returned percent cloud cover, Celsius temperature, kilometers-per-hour wind, and a horizon using a days-and-hours ISO duration. NWS merges consecutive equal values; preserve intervals, nulls, and provider issue time separately from fetch time. See the [official grid contract](https://weather-gov.github.io/api/gridpoints).

## Geocoding and Astronomy

Lance confirmed that the initial app is free and non-commercial. Use the mobile predecessor's Open-Meteo geocoding approach for US city/state and ZIP lookup, with no manual latitude/longitude entry. NWS remains the sole weather provider. The original web and desktop implementations use Nominatim; that alternative is not selected. The later compact location-bar request supersedes the December 1 action-only geolocation and always-confirm rules: fresh launches default to automatic browser geolocation, subject to permission; a resolved GPS location or single search match loads directly. Multiple search matches still require selection. Remembered search and favorites modes suppress automatic geolocation, and place-name lookup remains available after denial, failure, or unsupported access.

Research on November 30, 2026 verified the mobile service's Open-Meteo lookup and NWS weather composition. Read-only lookups for Austin, TX; Springfield, IL; and 53703 returned matching US places. The [current geocoding contract](https://open-meteo.com/en/docs/geocoding-api) uses countryCode=US, unlike the predecessor's country_code parameter. Validate country and offer candidate city/state matches. Browser behavior remains untested. The [free service terms](https://open-meteo.com/en/terms) limit use to non-commercial applications, matching the confirmed initial scope. Reassess provider terms before adding commercial use. Keep location attribution separate from NWS weather attribution.

The [public Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) requires informed developer selection, application-wide request limits, identification, attribution, and no API-backed autocomplete. Do not silently use it as a fallback.

The selected transport is direct Open-Meteo geocoding and a minimal same-origin NWS server adapter. December 1 probes for Austin, TX; Springfield, IL; and 53703 returned matching US candidates, cross-origin permission, and 24-hour caching. The current geocoding API supports comma-separated state names or abbreviations; retain candidate selection because prefix matching can also return parks and airports. The browser caches up to 50 searches for 24 hours and accepts cancellation signals. Search submission is explicit, without autocomplete or automatic retries.

Display linked attribution to Open-Meteo and GeoNames separately from NWS. Open-Meteo's free terms require non-commercial use and CC BY 4.0 attribution, with fewer than 600 calls per minute, 5,000 per hour, and 10,000 per day. Limits apply by application and IP. Browser end-to-end verification remains distinct from these command-line probes.

## Same-Origin NWS Adapter

`src/services/providers.ts` exports `searchLocations`, `resolveCoordinates`, `fetchForecast`, and `normalizeForecast`. NWS point metadata supplies the authoritative time zone. Browser location uses "Near" the returned NWS city because it describes a nearby place, not an exact address.

The server sends `ClearNightSky/0.1 (https://github.com/lancelarsen/ClearNightSkyWeb)` as its User-Agent. [NWS requires application identification](https://www.weather.gov/documentation/services-web-api); [Chrome drops custom User-Agent headers from fetch](https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_request_header). Both live NWS responses allowed cross-origin reads, but CORS permission alone does not meet identification requirements. The repository URL provides a real application contact route.

| GET Route | Validated Input | Response |
|---|---|---|
| `/api/nws/points` | Finite `lat` and `lon` within geographic bounds | NWS point GeoJSON |
| `/api/nws/grid` | Three uppercase letters for `office`; integers 0 to 999 for `x` and `y` | NWS grid GeoJSON |

URLs are constructed under `api.weather.gov`; callers cannot select arbitrary URLs or headers. Redirects are rejected. Each attempt has a 12-second timeout and a 3 MB response limit. HTTP 429 and 5xx receive at most one retry after one second. At most four distinct upstream requests run simultaneously per handler/isolate; identical requests share work. The cache has 128-entry and 12 MB text-memory bounds, estimating two bytes per JavaScript character. It uses at most 24 hours for points and 15 minutes for grid data, honoring shorter upstream max-age values. Observed headers were 24 hours and about 19 minutes respectively, not fixed provider promises. NWS does not publish a numerical rate allowance. Cache state is opportunistic and local to an isolate; it is not a global request quota.

The local server binds loopback port 3001, with Vite proxying `/api`. The authorized Codex Sites deployment uses server/worker.ts and the shared Web API implementation in server/nws.ts, preserving these same-origin routes. Static-only hosting cannot provide this adapter. No provider credentials are required. Do not add query logging for precise locations. Errors use no-store; successful forecast responses retain bounded public cache headers. Asset routes support GET and HEAD, while NWS routes remain GET-only.

The original web project uses SunCalc. The current application dependency is Astronomy Engine; domain calculations must be checked against independent astronomical cases. No external astronomy service is required.

Precipitation probability uses NWS wmoUnit:percent and is normalized to precipitationProbability in the 0 to 100 range. Missing, malformed, or unsupported precipitation data remains unknown without rejecting otherwise usable sky forecasts. Precip includes all precipitation types and is not an amount or a rain-only prediction.

## Astronomy Sources

Nightly highlights use the existing local Astronomy Engine dependency plus a bundled, dated IMO meteor catalog and NASA HEASARC target coordinates. Source pages open in a new tab through reviewed HTTPS links; no external prose or HTML is injected. No new network adapter, secret, storage service, or MCP connection is needed. NASA JPL Horizons is used for independent development validation, not called by visitors' browsers. The [source comparison](.thoth/changes/nightly-highlights/research.md#source-comparison) records other API and MCP options and their limits.

Vaonis support currently documents no public API. The app offers Vespera II target suggestions and official Singularity/Plan My Night links. It does not control the telescope or claim to import an observation plan. Revisit this boundary if Vaonis publishes a supported integration.

## Error and Compatibility Rules

Validate coordinates and provider shapes. Use bounded retry/backoff for transient failures, cancellation for superseded searches, and explicit errors for unsupported coverage. Preserve missing values and forecast horizon. Do not invent data after the provider's last interval.

These routes are internal application adapters, not a supported public API for external consumers. Define versioning and compatibility before adding external consumers.
