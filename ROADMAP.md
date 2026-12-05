# Roadmap

Owner: Coordinator.

## Approved Design

The December 1 product interview and eight-concept comparison are complete. Lance selected concept 5, Moonlit Horizon, as the [approved visual direction](DESIGN.md#approved-visual-direction). Implementation was subsequently authorized. The local app translates that direction into responsive components; desktop and phone browser acceptance passed on December 1, 2026.

## First Milestone

The implemented local milestone is a responsive, free, non-commercial US app for casual stargazers and telescope users. Use NWS weather, Open-Meteo city/state or ZIP lookup, and "Use My Location". Include multiple on-device favorites without accounts, a regular dark-sky theme, and red-light night mode.

Lead with the "Best Time to Stargaze" hero, followed by other good nights and the seven-night grid with inline hourly expansion. Consider all overnight hours, including after midnight. Require two continuous hours for qualifying recommendations. Rank by clarity and darkness, keep clear bright-moon nights eligible, and distinguish darker windows for faint objects. Temperature and wind are comfort information only. Use "No Good Nights Forecast" with clearly labeled shorter or less-clear alternatives when nothing qualifies.

The [forecast plan](.thoth/changes/forecast-plan/plan.md) records implementation slices and [acceptance checks](TESTING.md#acceptance-criteria). The plan records implemented numerical defaults, which are technical choices rather than user-approved thresholds. Open-Meteo runs in the browser; the minimal NWS server adapter handles identification and caching.

The runtime is verified locally. The milestone handoff records acceptance and Git supplies the check-in history. Follow [Workflow](WORKFLOW.md#planning-and-execution) through implementation, review, checks, and commit/push; saving answers or completing a slice is a checkpoint.

## Later Milestones

Lance authorized nightly astronomy highlights on December 4, 2026. The [nightly-highlights handoff](.thoth/changes/nightly-highlights/handoff.md) tracks researched meteor activity and peaks, locally calculated Moon/planet pairings, and Vespera II imaging suggestions beneath the Moon bars. This advances the earlier "What's Visible Tonight" idea. Notifications, global coverage, light pollution, advanced atmospheric conditions, and location comparison remain follow-up possibilities. Transient alerts, eclipse contacts, and direct telescope control need their own source and visibility contracts.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Ranking defaults | Architect and QA | Revisit when fixtures or usability expose poor recommendations |
| Public hosting | Gatekeeper | Codex Sites and clearnightsky.ailabs.com are authorized; maintain deployment and DNS evidence |
| Coverage beyond the US | Coordinator and Lance | Only if a later product request expands the US-only scope |
| Accounts, notifications, and later astronomy content | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
