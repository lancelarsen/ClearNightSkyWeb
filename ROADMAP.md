# Roadmap

Owner: Coordinator.

## Approved Design

The December 1 product interview and eight-concept comparison are complete. Lance selected concept 5, Moonlit Horizon, as the [approved visual direction](DESIGN.md#approved-visual-direction), then authorized implementation. The [December 3 five-track refinement](.thoth/changes/forecast-table-concepts/handoff.md#authorized-implementation-december-3) supersedes the initial large hero and disclosure rows while retaining the palette and artwork. Historical browser acceptance belongs to the corresponding task revision, not every later change.

## First Milestone

The implemented local milestone is a responsive, free, non-commercial US app for casual stargazers and telescope users. Use NWS weather, Open-Meteo city/state or ZIP lookup, and "Use My Location". Include multiple on-device favorites without accounts, a regular dark-sky theme, and red-light night mode.

Lead with the "Best Time to Stargaze" card and seven always-visible Night Cards with Cloud, Temp, Wind, Precip, and Moon tracks. Show the full astronomical night, including after midnight, with missing weather marked unknown. Rank one qualifying green window per night: at least two continuous hours of remaining astronomical darkness and known cloud cover of 10% or less throughout. Sort by average cloud cover, then longer duration, then earlier start. Moon, temperature, and wind provide context without changing qualification or rank. Use "No Excellent Viewing Windows This Week" when nighttime data exists but no window qualifies, while retaining the broader forecast. The [green-window refinement](.thoth/changes/settings-green-windows/handoff.md) and [recommendation contract](ARCHITECTURE.md#recommendation-rules) supersede the earlier shorter/less-clear alternatives.

The [forecast plan](.thoth/changes/forecast-plan/plan.md) records implementation slices and [acceptance checks](TESTING.md#acceptance-criteria). The plan records implemented numerical defaults, which are technical choices rather than user-approved thresholds. Open-Meteo runs in the browser; the minimal NWS server adapter handles identification and caching.

The milestone handoff records its local acceptance; application task handoffs record later verification and publication. These are revision-specific results, not a continuous health claim. Follow [Workflow](WORKFLOW.md#planning-and-execution) through implementation, review, checks, and commit/push; saving answers or completing a slice is a checkpoint.

## Later Milestones

Lance authorized nightly astronomy highlights on December 4, 2026. The [nightly-highlights handoff](.thoth/changes/nightly-highlights/handoff.md) records the initial implementation; [automatic source imports](.thoth/changes/automatic-astronomy/handoff.md) and [Vespera II suitability](.thoth/changes/vespera-suitability/handoff.md) record the December 5 refinements and publication evidence. This delivers the earlier "What's Visible Tonight" idea within those contracts. Notifications, global coverage, light pollution, advanced atmospheric conditions, and location comparison remain follow-up possibilities. Transient alerts, eclipse contacts, and direct telescope control need their own source and visibility contracts.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Ranking defaults | Architect and QA | Revisit when fixtures or usability expose poor recommendations |
| Public hosting | Gatekeeper | Codex Sites and clearnightsky.ailabs.com are authorized; maintain deployment and DNS evidence |
| Coverage beyond the US | Coordinator and Lance | Only if a later product request expands the US-only scope |
| Accounts, notifications, and later astronomy content | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
