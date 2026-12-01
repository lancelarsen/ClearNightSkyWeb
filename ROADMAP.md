# Roadmap

Owner: Coordinator.

## First Milestone

Plan a responsive US-only forecast prototype using NWS as the sole weather provider: location lookup and confirmation without manual latitude/longitude entry, available upcoming nights, numerical cloud cover and temperature, observing-location time, explicit astronomical darkness, lunar conditions, and understandable viewing-window highlights.

Lead the forecast view with the "Best Time to Stargaze" recommendation, followed by the seven-night forecast grid underneath, as approved in [Design](DESIGN.md#forecast-presentation).

Choose that recommendation across the seven nights and highlight every other good night. Separate general clear-sky opportunities from darker windows best for faint objects. Require at least one continuous hour for a recommended window and prefer longer windows when conditions are comparable. The [forecast plan](.thoth/changes/forecast-plan/plan.md) records a reversible ranking default and its concrete acceptance checks.

The interview and [plan](.thoth/changes/forecast-plan/plan.md) are sufficient to begin the first technical slice once execution is authorized. Follow [Workflow](WORKFLOW.md#planning-and-execution) and the milestone's [quantitative and qualitative acceptance](TESTING.md#acceptance-criteria). Carry authorized execution through the remaining steps and checks; saving answers or committing a slice is a checkpoint, not completion.

Start with the runtime scaffold and reference browser inspection, then verify Open-Meteo geocoding and NWS adapter access, identification, and caching. Open-Meteo is selected for the confirmed free non-commercial app. Resolve direct browser versus minimal server adapters in this technical slice. Implement the normalized forecast and astronomy modules with focused tests, connect the recommendation and grid, then complete desktop and narrow browser acceptance, build checks, and commit/push.

This milestone is the next proposed implementation task. The current interview and guide updates are planning-only; no application build is claimed here.

## Later Milestones

Add refresh and stale-data behavior during the initial usable forecast work. Consider saved locations, comparison, global coverage, notifications, light pollution, and advanced atmospheric conditions only after core behavior is verified and Lance prioritizes them.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Direct browser or minimal server adapters, identification, and caching | Architect | First technical slice, before live integration |
| Ranking defaults | Architect and QA | Revisit if fixtures or usability review expose poor recommendations |
| Exact dependencies and astronomy library | Architect | Before runtime scaffold |
| Hosting and deployment authority | Gatekeeper and Lance | Before first deployment |
| Coverage beyond the US | Coordinator and Lance | Only if a later product request expands the US-only scope |
| Favorites, accounts, notifications | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
