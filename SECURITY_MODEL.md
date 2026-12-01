# Security Model

Owner: Security.

## Current Boundary

The local application has a React browser client and a same-origin Node adapter for NWS. No application credentials, accounts, database, or deployment are added. The repository is public. Keep secrets, precise personal locations, raw conversations, private setup captures, and local installation identities out of commits.

## Application Requirements

Treat geocoding and weather responses as untrusted data. Validate shapes, coordinates, units, and values. Render names and errors as text, not injected HTML. Use HTTPS, constrain external destinations, and review any future proxy for SSRF and abuse limits.

Request browser location only through an explicit user action. Minimize retention and logging. Do not add analytics, accounts, notification permissions, or paid services without resolving their product and privacy implications.

Review dependencies and lockfile changes before release. Publicly visible reference repositories do not automatically establish redistribution rights. Before copying private source or assets into this public repository, verify ownership, license, and intended publication scope; conceptual reference use is sufficient for setup.

## Implemented Controls

The NWS adapter constructs HTTPS URLs under api.weather.gov from finite, bounded coordinates or a three-letter office and bounded integer grid coordinates. It ignores provider-supplied destination URLs and rejects redirects. Only GET is accepted. The adapter sends an application User-Agent, limits each upstream response to 3 MB, times out attempts after 12 seconds, and retries only once for HTTP 429 or 5xx. At most 16 distinct upstream requests run concurrently; identical requests share work. Its cache holds at most 128 entries. Responses use JSON content type and nosniff. Unexpected upstream failures return a generic error instead of internal details.

Open-Meteo searches use a fixed HTTPS endpoint with encoded query parameters and a US country filter. Returned country, coordinates, and time zone are validated. NWS forecast shapes, units, and intervals are normalized before calculation. Invalid or missing values never produce a clear-sky recommendation. Displayed provider names and errors use React text interpolation; no provider HTML is inserted.

Browser geolocation starts only from Use My Location. The user then selects the resolved candidate before it becomes the recent location. Coordinates travel to the local adapter and NWS to resolve coverage. Search text travels to Open-Meteo. Selected recent locations and explicit favorites persist in localStorage on the device; no account or cloud synchronization is involved. The application adds no analytics or query logging. The hosting environment may introduce logs and must be reviewed separately.

## Review Evidence and Limits

On December 1, 2026, the delegated Architect agent separately performed a focused Security review of server/api.ts, src/services/providers.ts, src/services/storage.ts, and src/App.tsx, which were implemented by other agents. The review used Thoth's Security review mode and inspected fixed-host URL construction, validation, redirects, resource bounds, text rendering, and geolocation permission flow. A combined run of domain, provider, storage, and server tests passed all 43 tests. The server tests demonstrate bounded upstream construction, identifying headers, rejected redirects in fetch configuration, caching, and method rejection; they do not exercise load exhaustion or every failure limit.

The review identified that recent-location clearing was hidden when no favorites existed. The implementer corrected the condition to expose Clear Saved Locations whenever a recent location or favorite is stored. Security verified the corrected source and that the handler clears both fields; browser acceptance remains QA's responsibility.

This is a local implementation review, not a penetration test or public-hosting approval. The local server binds loopback. Before a public deployment, verify TLS, same-origin routing, hosting logs, dependency advisories, response security headers, and application-wide abuse/rate controls. Current concurrency and cache limits bound work but do not impose a per-client request quota. Provider payloads remain an availability dependency; malformed or unusually large accepted data may still require stricter normalization limits.
