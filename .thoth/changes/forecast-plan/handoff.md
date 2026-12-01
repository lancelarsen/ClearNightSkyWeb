# Forecast Planning Handoff

## Confirmed Interview Direction

The current interview is planning-only. Lance chose US-only coverage with NWS as the sole weather provider; a "Best Time to Stargaze" recommendation across seven nights above the grid; and highlights for every other good night. Clear nights serve general stargazing, with darker windows distinguished as best for faint objects. Recommended windows must last at least one continuous hour, and longer windows rank higher when conditions are comparable. The initial UI excludes manual latitude/longitude entry and should investigate and reuse the prior location lookup where suitable.

See [Project](../../../PROJECT.md#starting-scope), [Design](../../../DESIGN.md#forecast-presentation), [Roadmap](../../../ROADMAP.md#first-milestone), and [Testing](../../../TESTING.md#acceptance-criteria).

## Open Work

Architect and Lance must settle the ranking formula and comparable-condition rules before recommendation implementation. Keep the reference defaults of cloud cover <=10% for Excellent and the existing darker-window heuristic distinct from user-approved numerical thresholds.

Architect and Researcher must review the previous lookup and current geocoder policy before selecting the provider. Nominatim is observed in the original web reference. NWS-only weather does not constitute approval of Nominatim or any other named geocoder.

Researcher completed that bounded source/policy review: mobile uses Open-Meteo geocoding with NWS weather, and three read-only city/state or ZIP lookups succeeded. See [API](../../../API.md#geocoding-and-astronomy) for current contracts and limits. The next interview question is whether the initial app will be non-commercial or include ads, subscriptions, or other commercial use; that affects eligibility for the free geocoding endpoint. No browser acceptance is implied.

Continue the interview or independent research until an implementable plan and concrete quantitative and qualitative checks are ready. No application implementation or browser acceptance has occurred in this consolidation.

## Source and Memory Boundary

PROJECT.md was intentionally updated to reflect the interview, so the setup memory seed's recorded PROJECT.md source hash is no longer current. This update did not modify the seed or any managed learning record. Supported recall or memory reconciliation must preserve that distinction.
