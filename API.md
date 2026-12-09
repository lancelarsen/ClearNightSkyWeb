# API

Owner: Architect.

## Forecast Boundary

Lance selected US-only coverage with the National Weather Service as the sole weather provider during the project interview. Geocoding resolves place names and is a separate decision from weather sourcing.

The reference implementations use https://api.weather.gov. Resolve point metadata from /points/{latitude},{longitude}, then follow the returned forecastGridData URL for skyCover, temperature, windSpeed, and probabilityOfPrecipitation time series. Hourly summaries may supplement this data; do not infer cloud-cover percentages from short forecast prose.

On December 1, 2026, live Madison point and grid requests succeeded. The grid returned percent cloud cover, Celsius temperature, kilometers-per-hour wind, and a horizon using a days-and-hours ISO duration. NWS merges consecutive equal values; preserve intervals, nulls, and provider issue time separately from fetch time. See the [official grid contract](https://weather-gov.github.io/api/gridpoints).

## Geocoding and Astronomy

Lance confirmed that the initial app is free and non-commercial. Use the mobile predecessor's Open-Meteo geocoding approach for US city/state and ZIP lookup, with no manual latitude/longitude entry. NWS remains the sole weather provider. The original web and desktop implementations use Nominatim; that alternative is not selected. The later compact location-bar request supersedes the December 1 action-only geolocation and always-confirm rules: fresh launches default to automatic browser geolocation, subject to permission; a resolved GPS location or single search match loads directly. Multiple search matches still require selection. Remembered search and favorites modes suppress automatic geolocation, and place-name lookup remains available after denial, failure, or unsupported access.

Research on November 30, 2026 verified the mobile service's Open-Meteo lookup and NWS weather composition. Read-only lookups for Austin, TX; Springfield, IL; and 53703 returned matching US places. The [current geocoding contract](https://open-meteo.com/en/docs/geocoding-api) uses countryCode=US, unlike the predecessor's country_code parameter. Validate country and offer candidate city/state matches. Those November 30 command-line probes did not test browser behavior. Later revision-specific checks are recorded in [Location Mode Verification](TESTING.md#location-mode-verification) and [Compact Location Bar](DESIGN.md#compact-location-bar); they do not establish continuous availability. The [free service terms](https://open-meteo.com/en/terms) limit use to non-commercial applications, matching the confirmed initial scope. Reassess provider terms before adding commercial use. Keep location attribution separate from NWS weather attribution.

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

Nightly highlights use local Astronomy Engine calculations and the same-origin `GET /api/astronomy/catalog` route. The route accepts no query parameters or visitor coordinates. `server/astronomy.ts` returns the versioned `CatalogResponse` defined in `src/domain/catalog-sources.ts`; the local Node adapter and deployed Worker use the same handler. Other methods return 405 and invalid paths or queries return 400. NWS remains the sole weather provider.

The importer fetches fixed OpenNGC `NGC.csv` and `addendum.csv` URLs under `raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/`, plus the [IMO calendar](https://www.imo.net/calendar/). Each request has a 12-second timeout and rejects redirects. Streamed byte limits are 5 MB for the main CSV, 300 KB for the addendum, and 1 MB for the calendar. The OpenNGC parser validates required columns, coordinates, supported object types, and IDs; the combined catalog must contain 10,000 to 20,000 distinct objects. The IMO parser decodes a bounded JSON reference table embedded in the page without executing scripts or inserting external HTML. Unexpected page structure fails validation rather than replacing the catalog with an empty result.

Sources refresh independently at most once per day per handler, with concurrent callers sharing one refresh. Conditional ETag requests reuse accepted raw content when upstream returns 304. A failure retains the source's last validated data and marks it stale; a bundled snapshot supports cold starts and failed first requests. Cache state is local to the Worker isolate, not a persistent store or application-wide polling schedule. Successful responses allow one hour of HTTP caching. The browser service also shares requests and caches an accepted response for one hour; it checks when enabled, on forecast refresh, when the page returns to the foreground, and hourly while the page is visible. No scheduler runs while the app is closed.

The response includes source identity, live/cached/bundled/unavailable status, source URL, version, optional license, accepted-fetch and last-check timestamps, staleness, applicable intervals, and returned record count. An unavailable or stale source does not disable another usable source. The endpoint returns only meteor profiles whose published activity overlaps the current eight-day presentation horizon. These selected profiles do not constitute an exhaustive meteor calendar. Missing radiant coordinates remain unavailable; annual dates are never rolled forward to manufacture current events.

Source pages open through reviewed HTTPS links. No new secret, account, paid API, database, or MCP connection is required. NASA JPL Horizons remains an independent development validation source, not a visitor-facing request. OpenNGC attribution and its CC BY-SA 4.0 license accompany the imported data; see [Data](DATA.md#highlight-catalogs). `scripts/refresh-astronomy.ts` refreshes the release fallback from the same parsers and fixed sources. Runtime source refresh does not require a new app deployment.

Vaonis support currently documents no public API. The app offers Vespera II target suggestions and official Singularity/Plan My Night links. It does not control the telescope or claim to import an observation plan. Revisit this boundary if Vaonis publishes a supported integration.

## Stargazing Forecast MCP

The Node adapter and Sites Worker expose a stateless Streamable HTTP endpoint at `POST /mcp`. The local endpoint is `http://127.0.0.1:3001/mcp`. On Codex Sites, connect through the private plugin provisioned for the site owner. Sites handles authorization for hosted MCP requests. The tool reads public forecast data and does not use the caller's identity or browser favorites. [Blinky Setup](README.md#daily-forecast-with-blinky)

`get_stargazing_forecast` accepts `location`, a required US city and state or five-digit ZIP code, and `nights`, an optional integer from 1 through 7 that defaults to 2. Open-Meteo and GeoNames resolve the place. An ambiguous result asks the caller for a more specific location. The tool uses the same NWS adapter, forecast normalization, and viewing-window rules as the app. [Recommendation Rules](ARCHITECTURE.md#recommendation-rules)

The result includes the resolved place, its IANA time zone, the NWS issue time, and the time the tool checked the forecast. Each `observingDate` identifies a local observing night that can continue past midnight. Darkness intervals and viewing-window timestamps use ISO 8601 UTC. Use `timeZone` to display the times locally, preserving the date change when a window crosses midnight.

Each night reports the coverage of its remaining dark hours, plus available cloud cover, temperature in Fahrenheit, wind in miles per hour, precipitation chance, and Moon illumination. An unknown range or Moon value is `null`. A `null` best window means there was no qualifying window in the available data. Check `cloudCoverage` and `darkness` before using that result to describe the night. The overall `bestWindow` is drawn from the returned nights. Location and forecast failures return an MCP tool error.

## Error and Compatibility Rules

Validate coordinates and provider shapes. Use bounded retry/backoff for transient failures, cancellation for superseded searches, and explicit errors for unsupported coverage. Preserve missing values and forecast horizon. Do not invent data after the provider's last interval.

The `/api/nws/*` and `/api/astronomy/catalog` routes are internal application adapters. The MCP tool is the forecast interface for connected clients. Define versioning and compatibility before opening an internal route to external consumers.
