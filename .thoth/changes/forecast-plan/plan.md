# Forecast Implementation Plan

## Outcome and Boundary

Build a phone-first, responsive, free, non-commercial US stargazing forecast app for casual stargazers and telescope users. Lead with "Best Time to Stargaze" selected across the next seven nights, show other good nights and the seven-night grid underneath with inline hourly expansion, and highlight every other good night. Clear nights suit general stargazing; distinguish darker windows as best for faint objects. Use Open-Meteo for city/state and ZIP lookup and NWS as the sole weather provider. Also offer "Use My Location", multiple on-device favorites without accounts, a regular dark-sky theme, and red-light night mode. Confirm a selected location and provide no manual coordinate fields.

The December 1 product interview and eight-concept comparison are complete. Lance selected concept 5, Moonlit Horizon, as the [approved visual direction](../../../DESIGN.md#approved-visual-direction). Lance subsequently authorized implementation. The React/Vite app, browser geocoder, minimal NWS server adapter, domain model, and Moonlit Horizon UI now exist locally. Local source and browser acceptance are recorded in [Handoff](handoff.md); this document does not control native goal status. Hosting is deferred until before deployment. Accounts, notifications, global coverage, light pollution, advanced seeing/transparency forecasts, and "What's Visible Tonight" content about the Moon, planets, and events remain outside this milestone. Follow [Project](../../../PROJECT.md), [Design](../../../DESIGN.md), [API](../../../API.md), and [Workflow](../../../WORKFLOW.md).

## Recommendation Defaults

The December 1 interview supersedes the earlier one-hour minimum and clarity-only ranking. Apply these requirements:

- Consider every overnight hour, including after midnight. Clear nights with a few clouds can qualify for general stargazing even with a bright moon. Distinguish darker windows for faint objects.
- Require at least 120 continuous minutes. Clip windows to actual astronomical darkness; missing required data breaks continuity. Longer windows are preferable when conditions are comparable.
- Rank using clarity and darkness. Temperature and wind describe comfort only and must not change viewing rank. The implemented score is duration-weighted mean cloud percentage plus 10 times the duration-weighted lunar penalty. Each lunar penalty is illumination fraction multiplied by max(0, sin(moon altitude)). Lower scores rank first, then longer duration, then earlier start. These weights are technical defaults, not user-approved numbers.
- The implementation uses cloud <=25% for general candidates and cloud <=10% with moon below the horizon or illumination <25% for darker windows. Both require 120 continuous minutes. Alternatives allow cloud <=50% and at least 30 minutes; already-qualifying general windows are excluded. Required weather or lunar gaps break eligibility. These are reversible technical defaults, not approved user thresholds.
- Select one primary recommendation across seven nights and highlight every other qualifying night. Preserve incomplete coverage, absent astronomical darkness, and missing values as explicit states.
- When no window qualifies, use the exact label "No Good Nights Forecast". Show available shorter or less-clear alternatives with clear labels; never present them as qualifying recommendations or invent an alternative when data is missing.

The defaults reuse the reference cloud bands while allowing lunar conditions to influence ranking without disqualifying bright-moon clear nights. Temperature and wind do not enter the score. Recheck affected fixtures when they change.

## Implementation Slices

| Slice | Owner and Paths | Work and Exit Evidence |
|---|---|---|
| Phone-First Concepts | Designer; concept artifacts and DESIGN.md | Complete: eight concepts delivered and concept 5, Moonlit Horizon, selected. Retain its mountain-and-stars header, silver/slate palette, expandable rows, and red-light mode. Illustrative image data does not define forecast logic or prove functional behavior. |
| Runtime and Reference | Developer and Designer; runtime config, package manifest/lockfile, DEVELOPMENT.md | Select supported React/TypeScript/Vite versions, establish actual development/check/build commands, and open the mobile and original web reference UI at desktop and narrow widths. Record palette, controls, spacing, states, and screenshots or observations before material UI work. |
| Provider Adapters | Architect and Developer, with Security for an added server boundary; src/services/ and server/ and API.md | Implement Open-Meteo US lookup, candidate confirmation, and user-requested browser location with denial/failure fallback; resolve NWS point metadata and numerical grid series. Test browser access and required identification, attribution, limits, caching, cancellation, and retry. Choose direct browser adapters or a minimal server adapter from that technical evidence before live integration. Record cache lifetimes and identification configuration. |
| Forecast Domain | Architect and Developer, with QA; src/domain/ and domain fixtures | Normalize intervals and units, retain missing values and issue/fetch times, use observing-location time zones, calculate actual darkness and lunar conditions, form continuous windows, and implement the defaults above. Verify deterministic boundary and ranking fixtures. |
| Recommendation and Grid | Designer and Developer; src/App.tsx and src/styles.css | Build the recommendation-first page and seven-night grid, other-good-night highlights, darker tags, location confirmation, on-device favorites, both viewing modes, inline hourly expansion, refresh/freshness, and honest loading/error/no-result/no-good-night states with labeled alternatives using reference patterns. |
| Acceptance and Check-In | QA, Designer, and Coordinator; tests and task handoff | Run documented lint, type checks, domain tests, production build, live provider smoke checks, and desktop/narrow browser review. Resolve required findings, update guides, and commit/push intended changes under existing policy. Deployment remains separate. |

The runtime, provider, domain, and UI slices are implemented in the working tree. The table retains their intended work and required exit evidence; final acceptance is not implied by implementation. Actual paths and commands are in [Code Map](../../../CODEMAP.md) and [Development](../../../DEVELOPMENT.md).

## Acceptance Checks

QA owns deterministic checks; Designer and QA own visual and experience review.

| Type | Required Evidence |
|---|---|
| Location and Providers | City/state and ZIP fixtures yield US candidate choices and confirmed coordinates/time zone. Browser tests cover Use My Location success, denial, failure, and unsupported access, and show no manual coordinate inputs. Weather adapters use only NWS; geocoding attribution remains distinct. Record provider identification, caching, and cancellation behavior. |
| Duration and Ranking | Reject 119 continuous minutes; accept 120 and 121. A data gap splits a window. Test the chosen clarity-and-darkness formula and deterministic ties; temperature and wind do not alter viewing rank. Test adopted numerical boundaries, fractional values, and nulls. |
| Nights and Lunar Meaning | A full fixture produces seven nights, selects across all seven, and highlights every other qualifying night. A clear, moonlit night remains a general opportunity. Darker tags follow their separate rule. No qualifying fixture yields "No Good Nights Forecast" with any shorter or less-clear alternatives clearly distinguished. |
| Time and Availability | Test DST transitions, midnight grouping, a location time zone different from the browser, incomplete horizon, no astronomical darkness, and missing inputs. Never substitute civil or nautical twilight under an astronomical label or fill absent forecast hours with clear conditions. |
| Qualitative UI | At representative desktop and narrow widths, with 320px checked where feasible, compare with the selected reference. The phone-first recommendation must be easy to find above other good nights and the grid; other good nights and faint-object tags must be understandable. Check inline hourly expansion, regular dark-sky and red-light modes, keyboard focus, touch targets, scrolling, loading, retry, refresh, and errors that explain the next action. Record observations and corrections. |
| Favorites | Save, select, and remove multiple locations across reload without an account or remote synchronization. Handle unavailable browser storage clearly. |
| Final Source | Run the actual configured lint/type/test/build checks against the final source, inspect the diff and intended commit, and report remaining evidence gaps. A build or push alone cannot establish the experience criteria. |

## Capabilities and Remaining Technical Work

The existing Researcher skill review is sufficient for these capabilities. Reuse the installed Thoth procedures and relevant React guidance. Coordinator exercised browser acceptance and recorded cases and limits in the handoff. No new skill installation is selected.

The selected stack uses Node 24, React/TypeScript/Vite, Astronomy Engine, browser Open-Meteo lookup, and a minimal NWS server adapter. Verify astronomical calculations with independent known cases. Gatekeeper and Lance choose hosting, deployment authority, and rollback before deployment.

The separate Thoth release identity issue is resolved and the managed update to 0.1.0-dev.35 is verified; see the [setup handoff](../setup/handoff.md#completed-release-fix-and-update-on-november-30-2026). Existing project decisions, memory, and storage are preserved. That earlier infrastructure update is separate from the subsequently authorized application implementation.
