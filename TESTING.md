# Testing

Owner: Inquisitor.

## Required Evidence

Use focused checks appropriate to changed behavior. Run lint, type checking, domain tests, and the production build as applicable. Report unavailable checks and their reasons. The configured commands are in [Development](DEVELOPMENT.md#local-commands). The December 1 milestone passed configured source checks and browser acceptance; the [task handoff](.thoth/changes/forecast-plan/handoff.md) records commands, results, and verification limits.

For material UI changes, compare against the selected reference page in a real browser at desktop and narrow widths. Check location search, loading, empty, error, retry, refresh, keyboard use, and horizontal forecast navigation. Report the reference and actual viewports.

## Acceptance Criteria

Define both quantitative and qualitative acceptance in each substantive plan before implementation. For each criterion, name the expected outcome, fixture or reference, concrete check, and responsible reviewer. Use relevant thresholds and observable pass/fail conditions; do not invent arbitrary performance targets. Planned checks are not results.

Quantitative checks include displaying seven nights when fixture data covers them, identifying a partial horizon when it does not, applying the current green-window criteria, and keeping missing data out of recommendations. Use deterministic domain fixtures and browser assertions against known data.

Use fixtures with opportunities on multiple nights to verify selection across the seven-night range and the ranked list in the Best Time card. Test 119-, 120-, and 121-minute windows, cloud cover at and just above 10%, missing data, and ties. Check that Moon illumination is visible without changing qualification or rank. See [Recommendation Rules](ARCHITECTURE.md#recommendation-rules).

Verify US-only coverage handling and that all forecast weather data comes from NWS. Check Open-Meteo city/state and ZIP lookup, automatic selection of a single result, selection among multiple results, attribution, and the absence of manual latitude/longitude fields. Test first-launch automatic "Use My Location", successful resolution without another confirmation, denial, failure, and unsupported access, preserving place-name lookup in every case. Restored Search or Favorites mode must suppress automatic geolocation. The current source/policy review supports selection for the free non-commercial app; provider and server fixtures exist, while final live and browser evidence must be recorded separately.

Qualitative review must confirm the phone-first hierarchy of ranked recommendations and the chronological grid, legible Moon percentages, and errors that explain the next action. Verify regular dark-sky and red-light modes, the "No Excellent Viewing Windows This Week" state, and unavailable nighttime data. At desktop and narrow widths, open Settings, verify sources and local timestamps, close with Escape and the Close button, and verify focus returns. Exercise both installation actions against a native prompt fixture and the platform fallback.

Test saving, selecting, and removing multiple favorites across a reload, with no account or remote synchronization. Verify graceful behavior when browser storage is unavailable and explicit removal of saved locations. Generated concepts do not satisfy these runtime checks.

## Domain Cases

Verify night grouping across midnight and daylight-saving changes, an observing time zone different from the browser, missing time-zone metadata, polar/no-darkness conditions, moon always above or below horizon, and rise/set events spanning dates.

Test the reference-default cloud-cover thresholds at 0, 10, 25, 50, and 100, intermediate fractional values, nulls, and invalid values. The reference-derived, unapproved darker-window heuristic uses cloud cover <=10% AND (moon below the horizon OR illumination <25%). A clear night with a bright moon must remain a general stargazing opportunity, even when it fails the darker-window rule. Keep that legacy derived value separate from the current Best Time qualification and ranking; Moon information remains context rather than a recommendation filter. Missing data must not qualify, and the legacy heuristic must not be described as a newly approved user threshold.

Test forecast intervals with hours, days, mixed durations, gaps, overlaps, offsets, and invalid input. Validate temperature units before conversion. Preserve actual forecast horizon and upstream issue time separately from fetch time.

Use deterministic fixtures for regression tests and a separately reported live provider smoke test. Confirm astronomical calculations against independently sourced known cases before relying on them.

## Historical Verification

The remaining sections retain results from their named feature revisions. Test counts, browser observations, pending publication notes, and superseded UI behavior are historical evidence, not current acceptance or a fresh test run. Use the linked task handoffs for source and delivery context. Record new individual runs in the active handoff and update the requirements above when approved behavior changes.

## Shared Highlights Verification

At its recorded revision, the shared-highlight refinement passed all 235 tests across 17 files, ESLint, TypeScript, and the production build. New cases cover intersection across every displayed night, partial/missing results, identity versus display names, immutability, accurate per-date windows and visibility, collapsed disclosure interaction, safe links, and shared-versus-unique placement in App. QA's partial-warning finding was corrected and verified. Designer checked desktop and 390/320-pixel layouts, keyboard toggling, Red Mode, actual new-tab navigation, and fixed forecast geometry; the final mobile spacing refinement was rebuilt. The [shared-highlights handoff](.thoth/changes/shared-highlights/handoff.md) records delivery separately.

## Nightly Highlights Verification

At its recorded revision, the nightly-highlight change passed lint, TypeScript checking, all 221 tests across 15 files, and the Vite/Sites Worker build under Node 24. The initial full run identified the old Settings assertion that allowed only four links; it was updated to require the newly authorized astronomy and Vaonis sources alongside all existing links. The final full run passed.

Eleven domain regressions cover independent weather behavior, precession, local dark windows, DST, no-darkness and unavailable states, safe source links, activity versus peak, catalogue expiration, and close-pair geometry. A NASA JPL Horizons Moon/Jupiter reference independently checks both altitudes and separation within 0.01 degree. Seven catalogue tests preserve distinct annual IMO predictions, source precision, inclusive seasonal bounds, unknown future peaks, independently retrieved HEASARC coordinates, and coverage across year boundaries. Component checks cover title links, explicit local versus UTC peak labels, partial calculation failures, a single visible coverage notice, and stable calculation reuse across weather-only updates.

Designer compared the feature with the live forecast at 1440, 390, and 320 pixels in Chromium, including Red Mode, keyboard focus, horizontal scrolling, and an actual NASA link opening in a new tab. Coordinator repeated the three widths in WebKit: no page overflow or runtime errors, fixed date/frame/highlight positions, moving hours and tracks, readable Settings, and retained horizontal position on link focus. A restored temporary tall-footer fixture verified the sticky header leaves with the forecast at its lower boundary; smooth scrolling was disabled only for that measurement. These are desktop browser-engine checks, not physical iPhone or Vespera hardware tests. The [handoff](.thoth/changes/nightly-highlights/handoff.md) records publication evidence separately.

## Single-Row Night Layout Verification

QA reviewed the December 2 CSS-only update to keep the desktop night-row arrangement at every width. Dates and badges remain inline, non-good nights show condition text, and good nights retain their viewing window. Button markup, expansion state, and keyboard behavior are unchanged. Lint, type checking, all 156 tests across eleven files, and the client/Worker build passed under Node 24; no implementation-mirroring tests were added for the CSS change.

Designer reported normal/red browser checks at 320, 390, and 1440 pixels with expanded hourly rows. A 320-pixel stress fixture with a scrollbar retained a long date, Good badge, and 11:10 PM to 11:59 PM range without clipping. At widths below 360 pixels, date/time text is 11 pixels and badges are 8 pixels, a compactness tradeoff recorded in Design. QA did not repeat the visual pass. This single-row requirement supersedes the earlier mobile stacked-row requirement; hosted verification remains part of publication.

## Textured Moon Verification

On December 2, QA independently checked six rendering regressions for the textured moon: seven instances have unique clip IDs and local references; new, first-quarter, full, and last-quarter phases retain the calculated geometry; only the phase clip mirrors for waning; and invalid input retains the unknown fallback. Existing App checks continue to require seven night-header moon icons and none in hourly rows. Lint, type checking, all 156 tests across eleven files, and the client/Worker build passed under Node 24. The built Worker serves both the new moon texture and revised Mostly Clear artwork with status 200, WebP content type, and exact source bytes.

Designer reported visual checks of all eight phases at 20, 36, and 96 pixels in normal and red modes, plus the app at 390 and 1440 pixels. QA did not repeat that browser pass. The generated lunar texture is illustrative; phase geometry and accessible labels come from the astronomical calculation. Hosted verification remains part of publication.

## Install Control Verification

QA added ten component tests for the Add to Home Screen control. They cover manual browser and iPhone/iPad guidance, dismissal focus, standalone detection, display-mode changes, the installed event, one-shot native prompts, pending-state disabling, acceptance, dismissal, prompt failure, and listener cleanup. Acceptance alone keeps the control available; the installed event hides it. Lint, type checking, all 150 tests across ten files, and the client/Worker build passed under Node 24. The added accepted-then-installed assertion also passed in the focused ten-test rerun.

These simulated events do not prove a native install prompt or physical iPhone installation. Designer owns browser presentation and interaction checks; hosted verification remains part of publication.

## Home-Screen Update Verification

QA added 19 synthetic lifecycle tests covering startup and foreground checks, unchanged builds, one reload for a new build, a ten-minute reload guard, retry after failure or timeout, malformed and oversized responses, hidden/offline behavior, typing deferral, cleanup, and unavailable guard storage. A regression reproduced navigation after going offline during typing; Architect added an online check before deferred navigation. The full final run passed lint, type checking, 140 tests across nine files, and the client/Worker build under Node 24.

The built Worker's served HTML contains one valid build marker and uses `Cache-Control: no-store`; fingerprinted assets retain immutable caching. QA independently reconstructed the asset digest, confirmed an in-memory asset change changes that digest, and verified that repeating the unchanged Worker build produces identical bytes. These are synthetic lifecycle and local Worker checks, not a physical iPhone standalone-session test. Already-loaded versions without this helper still require an initial fresh launch; hosted delivery verification remains separate.

## Location Mode Verification

For the single-bar location controls, QA updated the component suite and reran lint, type checking, all 121 tests across eight files, and the client/Worker build successfully under Node 24. The 27 App tests cover fresh automatic GPS selection, restored search/favorites without GPS, single-result selection and multiple-result confirmation, clearing location and forecast on search, favorite add/remove and chooser closure, and saved preferences across remount. Deferred GPS, search, and forecast responses cannot overwrite a later mode choice. StrictMode replay retains the current GPS callback while rejecting the obsolete generation; reselecting a favorite during its pending forecast still completes.

Designer reported browser checks at 320, 390, and 1440 pixels, with no overflow, plus ZIP and multiple-result searches, favorites, search focus, and red mode. QA did not repeat that browser pass. These results establish source and local interaction checks; hosted publication verification remains separate. Automatic GPS and single-result search selection supersede the earlier requirement to confirm every resolved location.

## Installed Icon Verification

The subsequent user-requested time-only format supersedes earlier checks for extra after-midnight date annotations. QA reviewed the shared window formatter and updated regression: the observing-night date remains, while window ranges and the hero omit additional calendar-date suffixes. Lint, type checking, all 106 tests across eight files, and the client/Worker build passed under Node 24. Publication verification remains separate.

For the subsequent mobile night-row layout, QA reviewed the markup and responsive CSS: condition text appears below the date on phones, including qualifying nights; weather and moon icons span the text block; and viewing-window information remains on its own line. The night-only moon-phase behavior is unchanged. Lint, type checking, all 106 tests across eight files, and the client/Worker build passed under Node 24. Designer reported 320- and 390-pixel browser checks, including expanded rows and red mode without overflow. QA did not repeat that browser pass; hosted verification remains part of publication.

QA verified the approved icon integration with lint, type checking, all 106 tests across eight files, and the combined client/Worker build under Node 24. Weather-icon cases cover cloud-cover boundaries and fractional values, null and invalid inputs, all ten explicit condition assets, and accessible names when artwork is not decorative. Missing data maps to Unknown; cloud cover alone does not imply rain, snow, fog, or thunderstorms. The app regression retains seven night-header moon phases and no hourly moon phases while checking the installed hourly weather image.

The built Worker served the web manifest and all 15 app/weather icon files with status 200, correct content types, and bytes matching their public source files. Manifest icon dimensions match the PNG dimensions. These checks do not replace Designer's browser review or the post-publication hosted check. Initial lint and type-check failures from missing imports were corrected by Coordinator before the passing run.

## Moon Phase and Copy Verification

For the December 1 copy cleanup and lunar display revision, QA reran lint, type checking, all 79 tests across seven files, and the combined client/Worker build successfully under Node 24. Component checks use the real moon-phase helper and icon with the May 1, 2024 last-quarter reference: night and hourly displays both expose the phase name and 50% illumination, the waning icon is mirrored, and the weather symbol remains alongside it. Separate domain tests cover phase naming and geometry. Other component checks retain the compact Clear Night Sky brand, numeric dates for after-midnight windows, partial-forecast and alternative labels, and provider attribution while checking removal of explanatory copy.

Coordinator reported browser checks of the integrated local app at 320 by 844, 390 by 844, and 1440 by 1000, including red mode, without horizontal overflow. Coordinator also inspected night and hourly moon icons alongside weather symbols. QA did not repeat that browser pass. These source and local-browser results do not establish publication of this revision; the hosted check remains part of delivery. Icon concepts awaiting selection are not deployed-app acceptance evidence.

The later December 1 request supersedes the hourly phase display described above: moon phase now appears only in each night header. QA updated the component regression to verify the actual last-quarter phase remains in the header, no moon-phase image appears in the expanded hourly region, and hourly weather icons remain. Lint, type checking, all 79 tests across seven files, and the combined client/Worker build passed again under Node 24. Browser and hosted checks for this follow-up remain Coordinator responsibilities.

## Worker Verification


On December 1, QA built the Sites Worker with Node 24 and directly exercised the generated `dist/server/index.js` fetch handler. The root page and its referenced JavaScript and CSS returned 200 with their expected content types. Hashed assets carried immutable cache headers; HEAD returned no body. Missing assets returned 404, unsupported methods returned 405, and invalid coordinates or arbitrary proxy routes returned 400. API errors carried `Cache-Control: no-store`.

The embedded `moonlit-horizon.png` response matched the source image byte-for-byte: 2,342,612 bytes, SHA-256 `74d527001035333928018d54689d2599971a128991e022658db16b7e6b8bef61`. Through that built Worker, live NWS requests for Madison returned point metadata with `America/Chicago` and grid MKX 38,64, followed by 93 cloud-cover intervals.

After Designer froze the visual revision, QA reran lint, type checking, all 67 tests across six files, and the combined Vite/Worker build successfully under Node 24. The component suite includes unequal-duration cloud conditions with missing rows, verifying that missing data is not treated as clear. A second smoke check against the final built Worker confirmed its root page, referenced assets, exact PNG bytes, and live NWS point/grid responses.

These checks exercised the local built Worker. They do not establish a published deployment, custom-domain readiness, or hosted browser acceptance. Record hosted verification separately.

## Hosted Compatibility Regression

The first hosted version returned 502 for NWS requests despite the earlier local smoke passing. Architect changed upstream fetch from `redirect: 'error'` to `redirect: 'manual'` for compatibility with the hosted Worker runtime. The existing non-success response handling still rejects redirects without following them.

QA independently reviewed the bounded change against the API contract, then reran lint, type checking, all 68 tests across six files, and the combined Vite/Worker build successfully under Node 24. The new regression simulates a runtime rejecting `redirect: 'error'`, verifies successful fetching with the supported mode, and checks that a 302 response causes no follow-up request or redirect-target disclosure.

After Sites version 2 deployed, Coordinator verified the live NWS forecast at both public addresses in Chrome. ZIP 53703 and Madison, WI searches returned candidates, and the selected location loaded seven nights, a best viewing window, after-midnight date context, hourly conditions, and NWS issue/fetch times. The custom domain had active SSL. The published desktop and 390-pixel layouts retained the Moonlit Horizon design; the narrow page had no horizontal overflow and red mode rendered correctly. These observations establish the hosted smoke check, not continuous availability or physical outdoor night-vision performance.


## Five-Track Forecast Verification

On December 3, QA updated App tests and added ForecastTable cases covering independent equal-value merging, unknown/gap handling, exact dark boundaries, midnight, daylight-saving row clocks, rise/set positions, no-event and unavailable Moon states, the full astronomical range versus remaining hours, and seven always-visible cards. Existing location, GPS cancellation, favorites, storage, red-mode, retry, and stale-data coverage remains.

Architect added precipitation normalization and independent Moon timeline cases. The rise/set fixtures compare Astronomy Engine with USNO Madison events on December 1 and 2, 2026 to within one minute. Moon display calculations remain separate from the unchanged recommendation heuristic.

Coordinator's final Node 24 run passed lint, type checking, and all 184 tests across twelve files. Browser evidence is recorded in [Design](DESIGN.md#five-track-implementation-verification). Those browser checks include a narrow no-good/alternative fixture, restored afterward, and real NWS forecast data. Physical iPhone and native installation behavior were not exercised.
