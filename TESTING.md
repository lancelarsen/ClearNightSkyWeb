# Testing

Owner: QA.

## Required Evidence

Use focused checks appropriate to changed behavior. Once a runtime exists, run lint, type checking, domain tests, and the production build as applicable. Report unavailable checks and their reasons. Setup documentation alone has no application test suite.

For material UI changes, compare against the selected reference page in a real browser at desktop and narrow widths. Check location search, loading, empty, error, retry, refresh, keyboard use, and horizontal forecast navigation. Report the reference and actual viewports.

## Acceptance Criteria

Define both quantitative and qualitative acceptance in each substantive plan before implementation. For each criterion, name the expected outcome, fixture or reference, concrete check, and responsible reviewer. Use relevant thresholds and observable pass/fail conditions; do not invent arbitrary performance targets. Planned checks are not results.

For the first forecast milestone, quantitative checks include displaying seven nights when fixture data covers them, identifying a partial horizon when it does not, applying the documented cloud and lunar thresholds, and keeping missing data out of recommendations. Use deterministic domain fixtures and browser assertions against known data.

Qualitative review must confirm that "Best Time to Stargaze" is easy to find above the seven-night grid, its recommendation is understandable, and errors explain the next action. Designer and QA should assess these examples against [Design](DESIGN.md#forecast-presentation) and the selected reference at desktop and narrow widths, recording observations and required corrections. A passing build or commit cannot replace that review.

## Domain Cases

Verify night grouping across midnight and daylight-saving changes, an observing time zone different from the browser, missing time-zone metadata, polar/no-darkness conditions, moon always above or below horizon, and rise/set events spanning dates.

Test cloud-cover thresholds at 0, 10, 25, 50, and 100, intermediate fractional values, nulls, and invalid values. Favorable hours require clear sky AND favorable lunar conditions. Missing data must not qualify.

Test forecast intervals with hours, days, mixed durations, gaps, overlaps, offsets, and invalid input. Validate temperature units before conversion. Preserve actual forecast horizon and upstream issue time separately from fetch time.

Use deterministic fixtures for regression tests and a separately reported live provider smoke test. Confirm astronomical calculations against independently sourced known cases before relying on them.
