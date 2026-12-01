# ClearNightSky

ClearNightSky helps stargazers find the best nights and hours to view the sky using their location, weather, and cloud cover. Amateur astronomers, astrophotographers, and casual observers should be able to scan upcoming nights and choose a viewing window.

## Confirmed Direction

Lance authorized a fresh project using the desktop, MCP, original web, and mobile web projects as references on November 30, 2026. The source inventory is in [References](REFERENCES.md). This is a new implementation; reference code is not automatically copied or treated as tested.

The working project is D:/Dev/AI/ClearNightSky. Its repository is [ClearNightSkyWeb](https://github.com/lancelarsen/ClearNightSkyWeb), with main as the check-in branch. Lance selected Commit and Push for verified changes. The initial app will be free and non-commercial.

## Starting Scope

Lance chose US-only coverage with NWS as the sole weather provider. The responsive web app leads with a "Best Time to Stargaze" recommendation selected across the upcoming seven nights, with the forecast grid underneath and every other good night highlighted. Limit results to available forecast data. Include location search and confirmation, hourly cloud cover and temperature, astronomical darkness, lunar information, refresh, and freshness indicators. These are planned requirements, not implemented features.

Clear nights are good for general stargazing; distinguish darker windows as best for faint objects. Retain cloud cover <=10% as the reference-derived Excellent default, and cloud cover <=10% AND (moon below the horizon OR illumination <25%) as the initial darker-window heuristic. These numerical thresholds are defaults from the references, not newly approved user thresholds. A bright moon alone must not exclude an otherwise clear night from general stargazing.

Recommended windows must last at least one continuous hour. As a reversible implementation default, consider general windows with cloud cover <=25%, require actual astronomical darkness, and break continuity at missing data. Rank by lower duration-weighted mean cloud cover, then longer duration, then earlier start; retain darker-window tags separately. This uses the existing Good band and defines equal mean cloud cover as comparable conditions for the duration tie-break. The numerical candidate threshold and ranking rule are proposed implementation defaults, not user-approved numbers. Explain recommendations as planning heuristics, not guarantees of seeing, transparency, or safety. Show an honest no-recommendation state when no window qualifies.

The initial UI has no manual latitude/longitude entry. Select Open-Meteo city/state and ZIP lookup from the mobile predecessor, with candidate selection and location confirmation, for the confirmed free non-commercial scope. NWS supplies weather only. See [API](API.md#geocoding-and-astronomy) for the reviewed provider evidence and remaining technical checks.

## Boundaries and Open Decisions

There is no application runtime yet. The [forecast plan](.thoth/changes/forecast-plan/plan.md) is sufficient to begin its first technical slice once Lance authorizes execution; no further product interview is required for that slice. Architect will resolve browser versus minimal server adapters from provider-access and identification tests. Coverage beyond the US is outside the initial scope and requires a new product decision. Before release, Gatekeeper and Lance must select hosting and deployment policy. Saved locations, accounts, notifications, light pollution, seeing/transparency, and astronomy events remain future scope owned by Coordinator and Lance.

See [Roadmap](ROADMAP.md) for the first implementation milestone and [Architecture](ARCHITECTURE.md) for defaults.
