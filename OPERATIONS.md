# Operations

Owner: Gatekeeper.

## Current Status

ClearNightSky is public without sign-in at [clearnightsky.ailabs.com](https://clearnightsky.ailabs.com) and [its Sites address](https://clearnightsky.lancel2.chatgpt.site). On December 1, 2026, Sites version 2 deployed successfully, custom-domain and SSL status were active, and the live seven-night NWS forecast worked at both addresses. The [publication handoff](.thoth/changes/sites-publication/handoff.md) records identifiers and evidence. The existing Site ID is appgprj_6b0f2ff610ac8191889c30874fe38c56 in .openai/hosting.json. Lance authorized publication after each verified application update; a Git push alone does not publish the application.

## Local Runtime

Use Node 24 and the commands in [Development](DEVELOPMENT.md#local-commands). `npm run dev` starts both the loopback NWS adapter and Vite; stopping that command stops both child processes. The adapter normally listens at 127.0.0.1:3001. Vite prints its actual URL and may choose another port when 5173 is occupied. The December 1 implementation session used 5174. `npm run build` now produces the browser assets and the self-contained Worker. Vite preview still needs the local API adapter and does not exercise the Worker deployment.

The adapter holds only bounded in-memory request/cache state. Restarting it drops that cache and pending requests without changing browser favorites or preferences. Browser preferences belong to the exact origin, including its port, so changing the Vite port can appear to lose saved locations. Remove individual favorites through the app. Clearing browser site data removes all saved locations and display preferences. Do not erase site data as a routine provider-error fix.

## Local Health and Recovery

Check that the printed web URL returns the app, then perform a city or ZIP lookup. A single result loads directly; choose a candidate when multiple results are returned. A populated seven-night view with the observing time zone and NWS issue/fetch times verifies the composed local flow. An empty or partial forecast is not by itself a service outage: coverage and cloud intervals can end before the seventh night. The independent Gatekeeper smoke check on December 1, 2026 received HTTP 200 from the app at port 5174 and the adapter's Madison point route at port 3001, with America/Chicago metadata. This observation does not imply continuous monitoring.

If the web app loads but every NWS request fails, check the API terminal and port 3001 before retrying. An occupied API port makes startup fail; stop only the process known to belong to this app, or configure both the API port and Vite proxy consistently. Search-only failures involve the separate browser Open-Meteo request. Inspect browser network errors without copying precise location queries into committed diagnostics. Refresh errors preserve the last loaded forecast with an out-of-date warning; use Retry after connectivity returns.

For a local code regression, retain any unrelated changes, inspect the diff, and restore or revert only the identified app change before rerunning the relevant checks. Reinstall with `npm ci` when dependency state differs from the lockfile, using the supported Node version. Restart the app and repeat the local smoke check. These recovery steps are documented procedures, not an exercised rollback or availability guarantee.

## Hosted Runtime and Publication

The Sites deployment uses dist/server/index.js, a Worker ES module that serves embedded client assets and the same-origin NWS adapter. It has no persistent server data or secrets. Each handler/isolate allows four distinct pending NWS requests, a 3 MB upstream response, a 12-second timeout per attempt, and one retry for HTTP 429 or 5xx. Cached text is bounded to an estimated 12 MB and 128 entries. These limits are not global traffic quotas, and a new isolate may start with an empty cache. See [API](API.md#same-origin-nws-adapter).

After the final source checks pass, the Coordinator follows the Sites source/package helper, saves the exact resulting artifact and source revision, and deploys it to the existing public Site. Record the commit, saved version, deployment ID, returned URL, and final status in the task handoff. Preserve the same Site identity and audience on future updates. Keep credentials in session memory and stdin. Documentation-only changes need no publication; application updates follow the standing [publication policy](WORKFLOW.md#publish-verified-updates).

Confirm the deployed URL loads and that a city or ZIP lookup and NWS forecast work through the hosted same-origin API. Confirm TLS, expected response content types, no-store errors, nosniff, and the built asset paths. Attach the custom domain through the supported Sites flow and apply only the DNS records it returns, preserving unrelated records. Do not guess a CNAME or report the custom domain live before its status and HTTPS response are verified.

## Astronomy Source Operations

The Node adapter and hosted Worker share `/api/astronomy/catalog`. It imports the fixed OpenNGC main/addendum CSV URLs and IMO calendar without paid bindings, credentials, visitor coordinates, or persistent storage. Each isolate shares one pending refresh and attempts source refresh at most once per day. New isolates can refresh independently; this is not a global request quota or a scheduled importer. Requests reject redirects and apply a 12-second timeout with streamed byte limits of 5 MB, 300 KB, and 1 MB respectively.

OpenNGC and IMO refresh independently. Failed imports retain validated isolate-local data or the bundled snapshot, preserving original fetch timestamps. Cache state can disappear on a new isolate or deployment. API responses and successful browser results cache for one hour; the browser checks on enable/app refresh, on return to the foreground and hourly while visible. No astronomy scheduler runs while the app is closed. An endpoint failure retains already loaded browser data with a failure state; a first-load failure has no browser catalogue fallback. Inspect Settings source status, fetched/checked times, stale flags, record counts, and coverage before describing data as current. Meteor facts are restricted to the upcoming eight days and their actual sourced dates; an expired snapshot cannot supply perpetual meteor coverage.

For release verification, exercise the catalog through both the Node and built Worker adapters, then through the hosted route. Check valid target counts, attribution/license delivery, honest fallback metadata, and independent NWS/static routes. Record final Worker and archive sizes and the supported Sites save/deployment result; a successful local bundle does not prove platform capacity or cold-start acceptance. If a source layout changes, preserve validated data and fix the parser against current source evidence rather than weakening validation or advancing dates. No unattended refresh or monitoring is configured.

## Hosted Recovery and Limits

For an unsuccessful deployment, preserve the returned version/deployment identifiers and inspect the terminal result before retrying. Do not create a replacement Site to bypass a failed publication. For a verified runtime regression, use the supported Sites deployment workflow to redeploy the last known-good saved version and matching artifact, then repeat the live smoke checks. Record the previous and replacement versions. Version 2 is the first version with a passing hosted forecast check; version 1 had a Worker redirect compatibility defect and must not be used as a known-good forecast release. No hosted rollback has yet been exercised.

Keep provider issue time and local fetch time distinct. Surface stale or incomplete forecasts without portraying them as current. Design retry and cancellation to avoid request storms.

Coordinator owns delivery and Gatekeeper reviews operational failures under the project workflow; this does not establish unattended monitoring or an availability guarantee. The application adds no request logging or analytics. Sites platform logging and platform-wide quotas are controlled by the hosting service; no particular retention window or extra allowance was verified by this code review. Reassess rate controls if observed traffic causes upstream throttling or service abuse. Browser preferences remain local to each exact origin, so local, Sites, and custom-domain favorites do not automatically migrate. Reassess backup and restore needs if persistent server storage is added. See [Security Model](SECURITY_MODEL.md#review-evidence-and-limits).

## Home-Screen App Updates

Mobile operating systems can resume an existing page instead of fetching a new document. The app now checks the published build on startup, return to the foreground, persisted page restoration, reconnection, and every five minutes while visible. The Worker injects a build fingerprint derived from the client assets and serves HTML with no-store; hashed assets remain immutable. A changed fingerprint triggers a reload when the user is not editing a field. A per-tab ten-minute cooldown prevents reload loops during mixed-version rollout and permits a later retry. Failed checks leave the current page usable. If session storage cannot retain the guard, automatic navigation is skipped.

This changes application-version freshness, not weather polling. Local favorites and preferences are retained. A page running a version from before this update has no update checker: fully close the home-screen app through the iPhone app switcher and reopen it once to load the new code. Do not delete the shortcut or clear website data as the first remedy. Physical iPhone lifecycle verification remains pending; desktop lifecycle tests cannot prove device-specific behavior.
