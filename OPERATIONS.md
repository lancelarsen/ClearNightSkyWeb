# Operations

Owner: Gatekeeper.

## Current Status

There is no deployed ClearNightSky application from this project and no hosting target has been selected. A Git push publishes repository changes, not an application release.

## Local Runtime

Use Node 24 and the commands in [Development](DEVELOPMENT.md#local-commands). `npm run dev` starts both the loopback NWS adapter and Vite; stopping that command stops both child processes. The adapter normally listens at 127.0.0.1:3001. Vite prints its actual URL and may choose another port when 5173 is occupied. This implementation session uses 5174. A production web build contains only the browser bundle; preview still needs the API adapter running and does not establish a deployment package.

The adapter holds only bounded in-memory request/cache state. Restarting it drops that cache and pending requests without changing browser favorites or preferences. Browser preferences belong to the exact origin, including its port, so changing the Vite port can appear to lose saved locations. Clear Saved Locations removes recent and favorite locations through the app; clearing browser site data also removes display preferences. Do not erase site data as a routine provider-error fix.

## Local Health and Recovery

Check that the printed web URL returns the app, then perform a city or ZIP lookup and confirm a candidate. A populated seven-night view with the observing time zone and NWS issue/fetch times verifies the composed local flow. An empty or partial forecast is not by itself a service outage: coverage and cloud intervals can end before the seventh night. The independent Gatekeeper smoke check on December 1, 2026 received HTTP 200 from the app at port 5174 and the adapter's Madison point route at port 3001, with America/Chicago metadata. This observation does not imply continuous monitoring.

If the web app loads but every NWS request fails, check the API terminal and port 3001 before retrying. An occupied API port makes startup fail; stop only the process known to belong to this app, or configure both the API port and Vite proxy consistently. Search-only failures involve the separate browser Open-Meteo request. Inspect browser network errors without copying precise location queries into committed diagnostics. Refresh errors preserve the last loaded forecast with an out-of-date warning; use Retry after connectivity returns.

For a local code regression, retain any unrelated changes, inspect the diff, and restore or revert only the identified app change before rerunning the relevant checks. Reinstall with `npm ci` when dependency state differs from the lockfile, using the supported Node version. Restart the app and repeat the local smoke check. These recovery steps are documented procedures, not an exercised rollback or availability guarantee.

## Before First Release

Gatekeeper and Lance select hosting, domain, deployment authority, and rollback procedure. Confirm the production build, browser checks, provider terms and attribution, location privacy behavior, caching/freshness, failure handling, and any service limits. Record the deployed revision and a verified smoke test.

Keep provider issue time and local fetch time distinct. Surface stale or incomplete forecasts without portraying them as current. Design retry and cancellation to avoid request storms.

The NWS adapter is now a backend boundary, so select operational ownership, incident response, health signals, request limits, and log retention before a public release. It has no persistent server data to back up. Reassess backup and restore needs if persistent server storage is later added. Confirm production TLS, same-origin routing, security headers, and provider identification rather than exposing the development server. See [Security Model](SECURITY_MODEL.md#review-evidence-and-limits) for the limits of the local review.
