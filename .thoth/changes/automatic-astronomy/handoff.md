# Automatic Astronomy Sources

## Authorized Scope and Plan

Lance authorized OpenNGC, Astronomy Engine and an automatic IMO importer on December 5, 2026, with free sources only. Preserve the approved forecast and highlight layouts. Replace the fixed production target shortlist and annual meteor table with automatically imported data, retaining local astronomical calculations and useful failure behavior.

1. Architect defines catalogue, precision, freshness and selection contracts.
2. Developer implements bounded same-origin source imports and a validated bundled fallback. Coordinator connects the client, selection and Settings credits.
3. QA verifies parsers, failure isolation, source refresh, date precision, ranking and full-catalogue performance. Security reviews the untrusted source boundary. Designer compares desktop and narrow UI against the live v48 reference.
4. Run lint, TypeScript, tests and the Worker build; review readiness, commit and push, then publish under the standing Workflow authorization.

## Acceptance

- Retrieve both OpenNGC files, with more than twelve valid physical targets and explicit attribution/license. Reject malformed input without replacing valid data. Developer and QA own parser/cache fixtures and a live import probe.
- Import only source-established meteor years and peak precision automatically. Never extrapolate dates or fabricate radiant coordinates; preserve date-only peak nights and partial/unavailable coverage. QA owns boundary and rendering tests.
- Calculate local dark observing windows with Astronomy Engine; exact deep-sky scan requires at least 30 minutes above 30 degrees. Bound full precision work to 48 candidates selected from the imported catalogue. Measure all seven nights. Coordinator and QA own domain checks.
- Prefer known green weather overlap and Moon-below-horizon overlap without changing weather recommendations. Unknown weather, magnitude or geometry must not become a fabricated measurement. QA verifies ranking and refresh invalidation.
- Keep fixed source URLs, bounded requests, no script execution and no paid dependencies/accounts/storage. Security reviews actual controls.
- Preserve shared and per-night highlighting, keyboard behavior, readable source/freshness information and desktop/390/320-width layout. Designer verifies against current production.

## Delegation and State

Actual specialists: `/root/architect`, `/root/developer`, `/root/qa`, `/root/security`; `/root/designer` inspected the live reference and is awaiting final local verification. Coordinator owns integration and publication. No native goal was created; this is ordinary authorized implementation.

## Implementation and Verification

The runtime catalogue now uses OpenNGC main plus addendum and an IMO calendar importer. The production endpoint returns 12,094 supported physical targets. The bundled fallback is server-only; the client bundle does not embed the catalogue. IMO data is limited to a short upcoming-week extract, with explicit date-only peaks and no invented radiant epoch. Astronomy Engine calculates location-specific geometry; green weather and known Moon-below-horizon overlap influence deep-sky selection without changing forecast recommendations.

The server refreshes each source independently once daily per isolate on demand. The browser checks hourly while visible, on return to the foreground, on initial activation and forecast refresh, with an hourly shared cache. There is no background job while the app is closed. Failed source refreshes preserve the last valid data or included snapshot and show freshness in Settings.

Coordinator ran lint, TypeScript, the full suite (267 passing tests across 21 files), and the production build. Subsequent small Settings wording and browser hourly/foreground refresh changes passed 34 affected hook/App tests and a rebuilt Worker. QA measured a seven-night calculation across 12,094 targets at approximately 330 ms on desktop Node 24, with at most 48 exact candidate scans per night. This is not physical-phone performance evidence.

Security independently verified both parser corrections and eleven importer tests. Architect updated the API, data and calculation contracts. Designer checked the existing production reference and local implementation at 1440, 390 and 320 pixels, including credits navigation, Red Mode and pinned dates while hours scroll. Gatekeeper recorded the existing v48 rollback target. See the adjacent specialist records for evidence and limits.

Final lint and all 268 tests across 21 files passed after the hourly/foreground refresh addition. The final built Worker returned HTTP 200 with both sources live, 12,094 targets, and a working license asset. Designer also verified long-name/stale-state and initial HTTP 503 fixtures at 320 pixels.


## Publication Receipt

Source `0b58e996c005a01cb130ff075b3d026ced9820fe` was pushed to origin/main and the existing Sites source repository. Sites accepted the matching archive (`sha256:be33e2cf16c682d7eb65e7bf665a05df47c95f893e4c0ec528590fad262e89d6`, 8888320 bytes) and published version 49, `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_401425bd8d2881918bf5437ca2df0b44`. Deployment `appgdep_6b144c40403881918ad88eb14679ba61` succeeded at 2026-12-05T17:39:17.683098+00:00.

The public [Clear Night Sky](https://clearnightsky.ailabs.com/) returned HTTP 200 with app version `2026.12.05.113756`. The hosted astronomy route returned 12,094 targets and two current meteor showers (Northern Taurids and Geminids), with both sources live and not stale. The licence asset returned HTTP 200, and NWS point lookup returned America/Chicago. Hosted browser verification is recorded in the adjacent design evidence. No paid source, API key, account, or storage binding was added. IMO imports remain dependent on the published page structure; failures preserve valid fallback data rather than inventing future dates.

