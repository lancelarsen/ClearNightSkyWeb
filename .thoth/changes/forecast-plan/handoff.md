# Forecast Planning Handoff

## Confirmed Interview Direction

The December 1 product interview is complete. Lance chose a phone-first app for casual stargazers and telescope users, with a "Best Time to Stargaze" hero, other good nights, and a seven-night grid with inline hourly expansion. Highlight every good night and consider all overnight hours, including after midnight. Two continuous hours now supersedes the earlier one-hour minimum.

Rank clarity and darkness; temperature and wind are comfort information only. Clear bright-moon nights remain good for general viewing, with separate darker-window tags for faint objects. When no night qualifies, use "No Good Nights Forecast" and clearly label available shorter or less-clear alternatives. Few-clouds thresholds and numerical ranking weights remain unapproved technical defaults.

The initial app is free, non-commercial, and US-only. Use NWS as the sole weather provider, Open-Meteo city/state or ZIP lookup, and "Use My Location" without manual coordinate inputs. Include multiple on-device favorites without accounts, a regular dark-sky theme, and red-light night mode. "What's Visible Tonight" with Moon, planets, and events is explicitly later.

See [Project](../../../PROJECT.md#starting-scope), [Design](../../../DESIGN.md#forecast-presentation), [Roadmap](../../../ROADMAP.md#first-milestone), and [Testing](../../../TESTING.md#acceptance-criteria).

## Plan Readiness

Eight phone-first UI concepts were delivered, and Lance selected concept 5, Moonlit Horizon. The [approved direction](../../../DESIGN.md#approved-visual-direction) uses a mountain-and-stars header, cool silver/slate palette, expandable night rows, and red-light mode. The [implementation plan](plan.md) records later technical slices and acceptance; concept generation, interview completion, and visual selection do not authorize application implementation or create a native goal.

Researcher previously completed the bounded source/policy review and three read-only place lookups; see [API](../../../API.md#geocoding-and-astronomy). Browser behavior, identification, caching, and live adapter integration remain unverified. Architect will resolve direct browser versus minimal server adapters and explicit ranking defaults before dependent implementation. Hosting remains deferred until before deployment.

No application implementation or browser acceptance has occurred. CUA is exposed but unexercised, and the existing skill review can be reused. Generated concepts are design artifacts, not evidence of a working application.

## Thoth Update Completed

The release identity issue is fixed and the managed update to 0.1.0-dev.35 is applied. Doctor is healthy, no transactions are pending, and existing memory and project decisions are preserved. See the [setup handoff](../setup/handoff.md#completed-release-fix-and-update-on-november-30-2026) for evidence. Application implementation remains a separate next step.

## Source and Memory Boundary

PROJECT.md was intentionally updated to reflect the interview, so the setup memory seed's recorded PROJECT.md source hash is no longer current. This update did not modify the seed or any managed learning record. Supported recall or memory reconciliation must preserve that distinction.

## UI Concepts Delivered

Eight generated phone-first design boards were delivered in this chat on December 1, each with a regular dark theme and red-light preview: 1 Quiet Observatory, 2 Midnight Atlas, 3 Aurora Glass, 4 Field Instrument, 5 Moonlit Horizon, 6 Night Journal, 7 Clear Signal, and 8 After Dark. Designer supplied the art directions; Coordinator generated the images. They use illustrative data and are exploratory visual references, not functional screens or verified forecast results. The full set remains in the host's generated-image storage for brainstorming. Lance selected **5 Moonlit Horizon**; its approved reference is retained at [Moonlit Horizon](../../../docs/design/moonlit-horizon-concept.png). Its sample data and astronomy details remain illustrative. Browser and accessibility acceptance have not occurred.