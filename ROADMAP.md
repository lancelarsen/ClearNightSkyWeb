# Roadmap

Owner: Coordinator.

## Approved Design

The December 1 product interview and eight-concept comparison are complete. Lance selected concept 5, Moonlit Horizon, as the [approved visual direction](DESIGN.md#approved-visual-direction). The next implementation step, once execution is authorized, is to translate that direction into responsive components while inspecting the predecessor references. The interview and visual selection do not authorize application implementation.

## First Milestone

After execution authorization, build a responsive, free, non-commercial US app for casual stargazers and telescope users. Use NWS weather, Open-Meteo city/state or ZIP lookup, and "Use My Location". Include multiple on-device favorites without accounts, a regular dark-sky theme, and red-light night mode.

Lead with the "Best Time to Stargaze" hero, followed by other good nights and the seven-night grid with inline hourly expansion. Consider all overnight hours, including after midnight. Require two continuous hours for qualifying recommendations. Rank by clarity and darkness, keep clear bright-moon nights eligible, and distinguish darker windows for faint objects. Temperature and wind are comfort information only. Use "No Good Nights Forecast" with clearly labeled shorter or less-clear alternatives when nothing qualifies.

The [forecast plan](.thoth/changes/forecast-plan/plan.md) records implementation slices and [acceptance checks](TESTING.md#acceptance-criteria). Exact few-clouds thresholds and ranking weights are unapproved technical defaults to settle and test before implementing the recommendation. Resolve direct browser versus minimal server adapters, identification, and caching in the technical slice.

No application runtime exists yet. Once execution is authorized, follow [Workflow](WORKFLOW.md#planning-and-execution) through implementation, review, checks, and commit/push; saving answers or completing a slice is a checkpoint.

## Later Milestones

"What's Visible Tonight", including the Moon, planets, and events, is explicitly later. Notifications, global coverage, light pollution, advanced atmospheric conditions, and location comparison remain follow-up possibilities. Refresh and stale-data behavior belong to the first usable forecast.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Direct browser or minimal server adapters, identification, and caching | Architect | First technical slice, before live integration |
| Ranking defaults | Architect and QA | Choose before domain implementation; revisit when fixtures or usability expose poor recommendations |
| Exact dependencies and astronomy library | Architect | Before runtime scaffold |
| Hosting and deployment authority | Gatekeeper and Lance | Before first deployment |
| Coverage beyond the US | Coordinator and Lance | Only if a later product request expands the US-only scope |
| Accounts, notifications, and later astronomy content | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
