# Operations

Owner: Gatekeeper.

## Current Status

There is no deployed ClearNightSky application from this project and no hosting target has been selected. A Git push publishes repository changes, not an application release.

## Before First Release

Gatekeeper and Lance select hosting, domain, deployment authority, and rollback procedure. Confirm the production build, browser checks, provider terms and attribution, location privacy behavior, caching/freshness, failure handling, and any service limits. Record the deployed revision and a verified smoke test.

Keep provider issue time and local fetch time distinct. Surface stale or incomplete forecasts without portraying them as current. Design retry and cancellation to avoid request storms.

If a backend or persistent data is added, define monitoring, operational ownership, incident response, backup and restore requirements before release. No availability or recovery guarantees are established by setup.
