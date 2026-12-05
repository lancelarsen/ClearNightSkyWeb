# Security Model

Owner: Security.

## Current Boundary

The application has a React browser client and a same-origin NWS adapter. The adapter runs through Node locally and a Cloudflare Worker for the user-authorized public Codex Sites deployment. No application credentials, accounts, or database are added. The repository is public. Keep secrets, precise personal locations, raw conversations, private setup captures, and local installation identities out of commits.

## Application Requirements

Treat geocoding and weather responses as untrusted data. Validate shapes, coordinates, units, and values. Render names and errors as text, not injected HTML. Use HTTPS, constrain external destinations, and review any future proxy for SSRF and abuse limits.

Following Lance's compact-location-bar request, request browser location automatically when the restored mode is Use My Location (the first-launch default), or when the user selects that mode. Browser permission still controls access; Search and Favorites remain available after denial. Minimize retention and logging. Do not add analytics, accounts, notification permissions, or paid services without resolving their product and privacy implications.

Review dependencies and lockfile changes before release. Publicly visible reference repositories do not automatically establish redistribution rights. Before copying private source or assets into this public repository, verify ownership, license, and intended publication scope; conceptual reference use is sufficient for setup.

## Implemented Controls

The NWS adapter constructs HTTPS URLs under api.weather.gov from finite, bounded coordinates or a three-letter office and bounded integer grid coordinates. It ignores provider-supplied destination URLs and rejects redirects. Only GET is accepted. The adapter sends an application User-Agent, limits each upstream response to 3 MB, times out attempts after 12 seconds, and retries only once for HTTP 429 or 5xx. At most four distinct upstream requests run concurrently per handler/isolate; identical requests share work. Its cache holds at most 128 entries and an estimated 12 MB of response text. Responses use JSON content type and nosniff. Errors are not cached and unexpected upstream failures return a generic error instead of internal details.

The Worker serves only embedded build assets at exact paths. It returns 404 for unknown paths rather than reading arbitrary files. Static responses use nosniff and no-referrer; geolocation is limited to the same origin by Permissions-Policy. HTML uses `Cache-Control: no-store` and hashed assets use immutable caching. This adds no identity boundary: the user explicitly selected public access without sign-in.

Open-Meteo searches use a fixed HTTPS endpoint with encoded query parameters and a US country filter. Returned country, coordinates, and time zone are validated. NWS forecast shapes, units, and intervals are normalized before calculation. Invalid or missing values never produce a clear-sky recommendation. Displayed provider names and errors use React text interpolation; no provider HTML is inserted.

Browser geolocation starts automatically in Use My Location mode. A successful resolved location becomes the recent location without another confirmation. A single search match also loads automatically; multiple matches require a selection. This supersedes the earlier explicit-action and mandatory-confirmation flow. Coordinates travel to the local adapter and NWS to resolve coverage. Search text travels to Open-Meteo. Selected recent locations, mode, bounded search text, and explicit favorites persist in localStorage on the device; no account or cloud synchronization is involved. The application adds no analytics or query logging. The hosting environment may introduce logs and must be reviewed separately.

## Review Evidence and Limits

On December 1, 2026, the delegated Architect agent separately performed a focused Security review of server/api.ts, src/services/providers.ts, src/services/storage.ts, and src/App.tsx, which were implemented by other agents. The review used Thoth's Security review mode and inspected fixed-host URL construction, validation, redirects, resource bounds, text rendering, and geolocation permission flow. A combined run of domain, provider, storage, and server tests passed all 43 tests. The server tests demonstrate bounded upstream construction, identifying headers, rejected redirects in fetch configuration, caching, and method rejection; they do not exercise load exhaustion or every failure limit.

The review identified that recent-location clearing was hidden when no favorites existed. The implementer corrected the condition to expose Clear Saved Locations whenever a recent location or favorite is stored. Security verified the corrected source and that the handler clears both fields; browser acceptance remains QA's responsibility.

The earlier review covered the local implementation, not the later Worker refactor or a penetration test. For the Worker change, Architect ran nine server tests covering fixed upstreams, header configuration, exact text and binary asset routing, HEAD and missing assets, pending-request limits and coalescing, byte-based cache eviction, expiration, independent handler state, oversized/malformed response rejection, and transient-error recovery. Independent final checks and deployed behavior belong in the deployment handoff; these unit tests alone do not verify production TLS or platform logging.

The local server binds loopback. Public hosting must preserve TLS and same-origin API routing. Platform-managed logs and application-wide abuse/rate controls remain separate from code-level resource bounds: the current limits are per isolate and do not impose a global or per-client request quota. The application does not log requests or coordinates. Provider payloads remain an availability dependency; malformed or unusually large accepted data may still require stricter normalization limits.
