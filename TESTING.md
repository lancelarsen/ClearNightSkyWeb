# Testing

Owner: QA.

## Required Evidence

Use focused checks appropriate to changed behavior. Once a runtime exists, run lint, type checking, domain tests, and the production build as applicable. Report unavailable checks and their reasons. Setup documentation alone has no application test suite.

For material UI changes, compare against the selected reference page in a real browser at desktop and narrow widths. Check location search, loading, empty, error, retry, refresh, keyboard use, and horizontal forecast navigation. Report the reference and actual viewports.

## Acceptance Criteria

Define both quantitative and qualitative acceptance in each substantive plan before implementation. For each criterion, name the expected outcome, fixture or reference, concrete check, and responsible reviewer. Use relevant thresholds and observable pass/fail conditions; do not invent arbitrary performance targets. Planned checks are not results.

For the first forecast milestone, quantitative checks include displaying seven nights when fixture data covers them, identifying a partial horizon when it does not, applying the documented cloud and lunar thresholds, and keeping missing data out of recommendations. Use deterministic domain fixtures and browser assertions against known data.

Use fixtures with opportunities on multiple nights to verify selection across the full available seven-night range and highlighting of every other good night. Test 59-, 60-, and 61-minute windows, including gaps that break continuity. Verify the [plan's proposed defaults](.thoth/changes/forecast-plan/plan.md#recommendation-defaults): lower mean cloud cover first, longer duration for equal means, then earlier start for deterministic ties. These tests validate the selected implementation rule, not user approval of its numerical thresholds.

Verify US-only coverage handling and that all forecast weather data comes from NWS. Check Open-Meteo city/state and ZIP lookup, candidate selection, confirmation, attribution, and the absence of manual latitude/longitude fields in the initial UI. The current source/policy review supports selection for the free non-commercial app; browser access, identification, caching, and live integration checks remain unexercised.

Qualitative review must confirm that "Best Time to Stargaze" is easy to find above the seven-night grid, its recommendation is understandable, and errors explain the next action. Designer and QA should assess these examples against [Design](DESIGN.md#forecast-presentation) and the selected reference at desktop and narrow widths, recording observations and required corrections. A passing build or commit cannot replace that review.

## Domain Cases

Verify night grouping across midnight and daylight-saving changes, an observing time zone different from the browser, missing time-zone metadata, polar/no-darkness conditions, moon always above or below horizon, and rise/set events spanning dates.

Test the reference-default cloud-cover thresholds at 0, 10, 25, 50, and 100, intermediate fractional values, nulls, and invalid values. The initial darker-window heuristic requires cloud cover <=10% AND (moon below the horizon OR illumination <25%). A clear night with a bright moon must remain a general stargazing opportunity, even when it fails the darker-window rule. Verify that the UI distinguishes these uses. Missing data must not qualify, and these defaults must not be described as newly approved user thresholds.

Test forecast intervals with hours, days, mixed durations, gaps, overlaps, offsets, and invalid input. Validate temperature units before conversion. Preserve actual forecast horizon and upstream issue time separately from fetch time.

Use deterministic fixtures for regression tests and a separately reported live provider smoke test. Confirm astronomical calculations against independently sourced known cases before relying on them.
