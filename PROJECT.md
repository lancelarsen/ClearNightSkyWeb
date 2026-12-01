# ClearNightSky

ClearNightSky helps stargazers find the best nights and hours to view the sky using their location, weather, and cloud cover. Amateur astronomers, astrophotographers, and casual observers should be able to scan upcoming nights and choose a viewing window.

## Confirmed Direction

Lance authorized a fresh project using the desktop, MCP, original web, and mobile web projects as references on November 30, 2026. The source inventory is in [References](REFERENCES.md). This is a new implementation; reference code is not automatically copied or treated as tested.

The working project is D:/Dev/AI/ClearNightSky. Its repository is [ClearNightSkyWeb](https://github.com/lancelarsen/ClearNightSkyWeb), with main as the check-in branch. Lance selected Commit and Push for verified changes.

## Starting Scope

Lance chose US-only coverage with NWS as the sole weather provider. The responsive web app leads with a "Best Time to Stargaze" recommendation selected across the upcoming seven nights, with the forecast grid underneath and every other good night highlighted. Limit results to available forecast data. Include location search and confirmation, hourly cloud cover and temperature, astronomical darkness, lunar information, refresh, and freshness indicators. These are planned requirements, not implemented features.

Clear nights are good for general stargazing; distinguish darker windows as best for faint objects. Retain cloud cover <=10% as the reference-derived Excellent default, and cloud cover <=10% AND (moon below the horizon OR illumination <25%) as the initial darker-window heuristic. These numerical thresholds are defaults from the references, not newly approved user thresholds. A bright moon alone must not exclude an otherwise clear night from general stargazing.

Recommended windows must last at least one continuous hour. Rank longer windows higher when conditions are comparable. The exact ranking formula and definition of comparable conditions remain open. Explain recommendations as planning heuristics, not guarantees of seeing, transparency, or safety. Keep unsupported or missing conditions explicit.

The initial UI has no manual latitude/longitude entry. Investigate and reuse the previous location lookup where suitable. Nominatim is observed in the original web reference, but current policy review and final geocoder selection remain pending. Choosing NWS as the sole weather provider does not approve a named geocoder.

## Boundaries and Open Decisions

There is no application runtime yet. Current work consolidates the interview and plan. Architect, Researcher, and Lance must resolve the ranking and geocoder questions before dependent implementation. Coverage beyond the US is outside the initial scope and requires a new product decision. Before release, Gatekeeper and Lance must select hosting and deployment policy. Saved locations, accounts, notifications, light pollution, seeing/transparency, and astronomy events remain future scope owned by Coordinator and Lance.

See [Roadmap](ROADMAP.md) for the first implementation milestone and [Architecture](ARCHITECTURE.md) for defaults.
