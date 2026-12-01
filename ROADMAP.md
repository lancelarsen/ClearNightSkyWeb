# Roadmap

Owner: Coordinator.

## First Milestone

Plan a responsive US-only forecast prototype using NWS as the sole weather provider: location lookup and confirmation without manual latitude/longitude entry, available upcoming nights, numerical cloud cover and temperature, observing-location time, explicit astronomical darkness, lunar conditions, and understandable viewing-window highlights.

Lead the forecast view with the "Best Time to Stargaze" recommendation, followed by the seven-night forecast grid underneath, as approved in [Design](DESIGN.md#forecast-presentation).

Choose that recommendation across the seven nights and highlight every other good night. Separate general clear-sky opportunities from darker windows best for faint objects. Require at least one continuous hour for a recommended window and prefer longer windows when conditions are comparable; resolve the exact ranking rule before dependent implementation.

Before implementation, complete the focused interview and plan under [Workflow](WORKFLOW.md#planning-and-execution), resolving consequential prerequisites and defining the milestone's [quantitative and qualitative acceptance](TESTING.md#acceptance-criteria). Once execution is authorized, carry that milestone through its remaining steps and checks; saving answers or committing a slice is a checkpoint, not completion.

Start by verifying NWS contracts, reviewing the previous lookup and current geocoder policy, and opening the reference UI in a browser. Nominatim is observed in the reference but is not yet selected. After the plan is sufficient and execution is authorized, scaffold React/TypeScript/Vite, then implement the normalized forecast and astronomy modules with focused tests before connecting the recommendation and grid. Finish with desktop and narrow browser acceptance, build checks, and commit/push.

This milestone is the next proposed implementation task. The current interview and guide updates are planning-only; no application build is claimed here.

## Later Milestones

Add refresh and stale-data behavior during the initial usable forecast work. Consider saved locations, comparison, global coverage, notifications, light pollution, and advanced atmospheric conditions only after core behavior is verified and Lance prioritizes them.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Geocoder selection and current policy, informed by prior lookup | Architect and Researcher | Before location search implementation |
| Ranking formula and comparable-condition rules | Architect and Lance | Before recommendation implementation |
| Exact dependencies and astronomy library | Architect | Before runtime scaffold |
| Hosting and deployment authority | Gatekeeper and Lance | Before first deployment |
| Coverage beyond the US | Coordinator and Lance | Only if a later product request expands the US-only scope |
| Favorites, accounts, notifications | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
