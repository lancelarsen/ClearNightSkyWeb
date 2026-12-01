# Forecast Planning Handoff

## Confirmed Interview Direction

The current interview is planning-only. Lance chose US-only coverage with NWS as the sole weather provider; a "Best Time to Stargaze" recommendation across seven nights above the grid; and highlights for every other good night. Clear nights serve general stargazing, with darker windows distinguished as best for faint objects. Recommended windows must last at least one continuous hour, and longer windows rank higher when conditions are comparable. The initial UI excludes manual latitude/longitude entry and should investigate and reuse the prior location lookup where suitable.

See [Project](../../../PROJECT.md#starting-scope), [Design](../../../DESIGN.md#forecast-presentation), [Roadmap](../../../ROADMAP.md#first-milestone), and [Testing](../../../TESTING.md#acceptance-criteria).

## Plan Readiness

Lance confirmed the initial app is free and non-commercial. Open-Meteo city/state and ZIP geocoding is selected from the mobile predecessor, with NWS as the sole weather provider. The [implementation plan](plan.md) is sufficient to begin its first technical slice once execution is authorized. No further product question is required for that slice.

The plan selects reversible defaults: general candidates at cloud cover <=25% during actual astronomical darkness, at least 60 continuous minutes, with missing data breaking continuity. Rank by lower duration-weighted mean cloud cover, then longer duration, then earlier start. Separate darker tags retain <=10% cloud and favorable lunar conditions. These are implementation defaults, not user-approved numerical thresholds.

Researcher completed the bounded source/policy review: mobile uses Open-Meteo geocoding with NWS weather, and three read-only city/state or ZIP lookups succeeded. See [API](../../../API.md#geocoding-and-astronomy) for current contracts and limits. The confirmed non-commercial scope resolves the eligibility question. Browser behavior, identification, caching, and live adapter integration still require technical verification; Architect will resolve direct browser versus minimal server adapters in the first slice.

No application implementation or browser acceptance has occurred. CUA is exposed but unexercised, and the existing skill review can be reused. The next user action is to authorize execution of the plan. Hosting remains deferred before deployment. No native goal was created.

## Separate Update Blocker

The managed Thoth update remains partially complete: sync refused changed content under the same 0.1.0-dev.34 release label, and no update transaction started. Preserve the original installed helper and storage. Details and required resolution remain in the [setup handoff](../setup/handoff.md#update-check-on-november-30-2026); this plan does not bypass or resolve that blocker.

## Source and Memory Boundary

PROJECT.md was intentionally updated to reflect the interview, so the setup memory seed's recorded PROJECT.md source hash is no longer current. This update did not modify the seed or any managed learning record. Supported recall or memory reconciliation must preserve that distinction.
