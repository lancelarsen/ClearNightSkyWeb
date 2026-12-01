# Forecast Implementation Plan

## Outcome and Boundary

Build a responsive, free, non-commercial US stargazing forecast app. Lead with "Best Time to Stargaze" selected across the next seven nights, show the seven-night grid underneath, and highlight every other good night. Clear nights suit general stargazing; distinguish darker windows as best for faint objects. Use Open-Meteo for city/state and ZIP lookup and NWS as the sole weather provider. Confirm a selected location and provide no manual coordinate fields.

This plan is sufficient to begin the first technical slice once Lance authorizes execution. No application has been built and no native goal is created by this record. Hosting is deferred until before deployment. Accounts, notifications, global coverage, light pollution, and advanced seeing/transparency forecasts remain outside this milestone. Follow [Project](../../../PROJECT.md), [Design](../../../DESIGN.md), [API](../../../API.md), and [Workflow](../../../WORKFLOW.md).

## Recommendation Defaults

The following are reversible implementation defaults, not user-approved numerical thresholds or a guarantee of observing quality:

- A general candidate interval has cloud cover <=25%, using the existing Good band, and falls within actual astronomical darkness. A bright moon does not disqualify it.
- A darker subset has cloud cover <=10% AND (moon below the horizon OR illumination <25%). Tag these intervals separately as favorable for faint objects; do not use lunar brightness to exclude general opportunities.
- Form contiguous intervals from valid normalized data, clipped to astronomical darkness. Missing required data breaks continuity. Recommended windows must contain at least 60 continuous minutes, matching Lance's one-hour requirement.
- Rank general windows by lower duration-weighted mean cloud cover, then longer duration, then earlier absolute start time. Equal mean cloud cover defines comparable conditions for the duration tie-break. Use one deterministic primary recommendation and highlight each other night containing a qualifying general window.
- Preserve absent astronomical darkness, incomplete forecast coverage, and unknown values as explicit states. When no window qualifies, show no recommendation and retain the available grid; do not fabricate a best night.

Architect owns refining these defaults if fixtures or usability evidence expose a problem. Record a changed rule and rerun affected checks; do not portray a technical default as a new user decision.

## Implementation Slices

| Slice | Owner and Paths | Work and Exit Evidence |
|---|---|---|
| Runtime and Reference | Developer and Designer; runtime config, package manifest/lockfile, DEVELOPMENT.md | Select supported React/TypeScript/Vite versions, establish actual development/check/build commands, and open the mobile and original web reference UI at desktop and narrow widths. Record palette, controls, spacing, states, and screenshots or observations before material UI work. |
| Provider Adapters | Architect and Developer, with Security for an added server boundary; proposed src/services/ and API.md | Implement Open-Meteo US lookup and candidate confirmation; resolve NWS point metadata and numerical grid series. Test browser access and required identification, attribution, limits, caching, cancellation, and retry. Choose direct browser adapters or a minimal server adapter from that technical evidence before live integration. Record cache lifetimes and identification configuration. |
| Forecast Domain | Architect and Developer, with QA; proposed src/domain/ and domain fixtures | Normalize intervals and units, retain missing values and issue/fetch times, use observing-location time zones, calculate actual darkness and lunar conditions, form continuous windows, and implement the defaults above. Verify deterministic boundary and ranking fixtures. |
| Recommendation and Grid | Designer and Developer; proposed src/components/ and styles | Build the recommendation-first page and seven-night grid, other-good-night highlights, darker tags, location confirmation, refresh/freshness, and honest loading/error/no-result/no-recommendation states using reference patterns. |
| Acceptance and Check-In | QA, Designer, and Coordinator; tests and task handoff | Run documented lint, type checks, domain tests, production build, live provider smoke checks, and desktop/narrow browser review. Resolve required findings, update guides, and commit/push intended changes under existing policy. Deployment remains separate. |

Source paths are proposed until scaffolding establishes them. Preserve the existing guides and record actual paths and commands in CODEMAP.md and DEVELOPMENT.md. A command named here is not a claim that it exists or has run.

## Acceptance Checks

QA owns deterministic checks; Designer and QA own visual and experience review.

| Type | Required Evidence |
|---|---|
| Location and Providers | City/state and ZIP fixtures yield US candidate choices and confirmed coordinates/time zone. Browser tests show no manual coordinate inputs. Weather adapters use only NWS; geocoding attribution remains distinct. Record provider identification, caching, and cancellation behavior. |
| Duration and Ranking | Reject 59 continuous minutes; accept 60 and 61. A data gap splits a window. Lower mean cloud cover ranks first, then longer duration for equal means, then earlier start. Test fractional cloud values around 10 and 25 and preserve nulls. |
| Nights and Lunar Meaning | A full fixture produces seven nights, selects across all seven, and highlights every other qualifying night. A clear, moonlit night remains a general opportunity. Darker tags follow their separate rule. No qualifying fixture yields an honest no-recommendation state. |
| Time and Availability | Test DST transitions, midnight grouping, a location time zone different from the browser, incomplete horizon, no astronomical darkness, and missing inputs. Never substitute civil or nautical twilight under an astronomical label or fill absent forecast hours with clear conditions. |
| Qualitative UI | At representative desktop and narrow widths, with 320px checked where feasible, compare with the selected reference. The recommendation must be easy to find above the grid; other good nights and faint-object tags must be understandable. Check keyboard focus, touch targets, scrolling, loading, retry, refresh, and errors that explain the next action. Record observations and corrections. |
| Final Source | Run the actual configured lint/type/test/build checks against the final source, inspect the diff and intended commit, and report remaining evidence gaps. A build or push alone cannot establish the experience criteria. |

## Capabilities and Remaining Technical Work

The existing Researcher skill review is sufficient for these capabilities. Reuse the installed Thoth procedures and relevant React guidance. CUA is exposed but browser execution is unexercised; establish an effective browser path during the first slice. No new skill installation is selected.

The remaining adapter, exact dependency, and astronomy-library choices are technical work with named owners, not reasons to restart the product interview. Verify astronomical calculations with independent known cases. Gatekeeper and Lance choose hosting, deployment authority, and rollback before deployment.

The separate Thoth release identity issue is resolved and the managed update to 0.1.0-dev.35 is verified; see the [setup handoff](../setup/handoff.md#completed-release-fix-and-update-on-november-30-2026). Existing project decisions, memory, and storage are preserved. This does not start application implementation.
