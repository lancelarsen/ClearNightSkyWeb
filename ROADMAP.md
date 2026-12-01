# Roadmap

Owner: Coordinator.

## First Milestone

Build a responsive forecast prototype from the approved reference direction: location search and confirmation, available upcoming nights, numerical cloud cover and temperature, observing-location time, explicit astronomical darkness, lunar conditions, and understandable viewing-window highlights.

Lead the forecast view with the "Best Time to Stargaze" recommendation, followed by the seven-night forecast grid underneath, as approved in [Design](DESIGN.md#forecast-presentation).

Before implementation, complete the focused interview and plan under [Workflow](WORKFLOW.md#planning-and-execution), resolving consequential prerequisites and defining the milestone's [quantitative and qualitative acceptance](TESTING.md#acceptance-criteria). Once execution is authorized, carry that milestone through its remaining steps and checks; saving answers or committing a slice is a checkpoint, not completion.

Start by verifying provider contracts and opening the reference UI in a browser. Scaffold React/TypeScript/Vite, then implement the normalized forecast and astronomy modules with focused tests before connecting the grid. Finish with desktop and narrow browser acceptance, build checks, and commit/push.

This milestone is the next proposed implementation task. The current authorization establishes project setup and guides; no application build is claimed here.

## Later Milestones

Add refresh and stale-data behavior during the initial usable forecast work. Consider saved locations, comparison, global coverage, notifications, light pollution, and advanced atmospheric conditions only after core behavior is verified and Lance prioritizes them.

## Deferred Decisions

| Decision | Owner | Revisit Trigger |
|---|---|---|
| Geocoder and provider policy | Architect and Researcher | Before location search implementation |
| Exact dependencies and astronomy library | Architect | Before runtime scaffold |
| Hosting and deployment authority | Gatekeeper and Lance | Before first deployment |
| Global forecast coverage | Architect and Lance | Before supporting locations beyond NWS coverage |
| Favorites, accounts, notifications | Coordinator and Lance | When prioritizing follow-up features |
| Raw conversation retention | Scribe and Lance | Before enabling any raw capture |
