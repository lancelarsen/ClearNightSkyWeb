# ClearNightSky

ClearNightSky helps casual stargazers and telescope users find the best nights and hours to view the sky using their location, weather, and cloud cover. Users should be able to scan upcoming nights and choose a viewing window.

## Confirmed Direction

Lance authorized a fresh project using the desktop, MCP, original web, and mobile web projects as references on November 30, 2026. The source inventory is in [References](REFERENCES.md). This is a new implementation; reference code is not automatically copied or treated as tested.

The working project is D:/Dev/AI/ClearNightSky. Its repository is [ClearNightSkyWeb](https://github.com/lancelarsen/ClearNightSkyWeb), with main as the check-in branch. Lance selected Commit and Push for verified changes. The initial app will be free and non-commercial.

## Starting Scope

The December 1, 2026 interview confirms US-only coverage with NWS as the sole weather provider. The responsive web app leads with a "Best Time to Stargaze" recommendation selected across the upcoming seven nights, followed by other good nights and the forecast grid. Highlight all good nights and provide inline expansion for hourly detail. Include the entire overnight period, including hours after midnight, limited to available data. Location lookup, hourly cloud cover, astronomical darkness, lunar information, refresh, and freshness indicators are implemented in the local working tree.

Use a simple few-clouds default for general stargazing. Clear nights remain good even with a bright moon; distinguish darker windows as best for faint objects. The reference cloud bands and lunar thresholds are unapproved numerical defaults, not user decisions. Rank by clarity and darkness; show temperature and wind as comfort information only. The implemented technical defaults are documented in the [forecast plan](.thoth/changes/forecast-plan/plan.md#recommendation-defaults); they remain implementation choices, not user-approved numerical rules.

Recommended windows must last at least two continuous hours. This December 1 decision supersedes the earlier one-hour minimum. Missing required data breaks continuity. Explain recommendations as planning heuristics, not guarantees of seeing, transparency, or safety. When no window qualifies, use the exact label "No Good Nights Forecast" and clearly label any shorter or less-clear alternatives so they are not mistaken for qualifying recommendations.

Provide a single-row Use My Location / Search / Favorites selector with no manual coordinate fields. Default to automatic browser geolocation on first launch, remember the selected mode locally, automatically load a single search match or resolved device location, and ask users to choose when a search returns multiple matches. Retain Open-Meteo for place-name lookup and NWS for weather. Support multiple favorites stored on the device without an account. Offer a red-light night mode alongside the regular dark-sky theme. See [API](API.md#geocoding-and-astronomy) and [Data](DATA.md#storage-and-privacy) for provider and storage boundaries.

## Boundaries and Open Decisions

The local React/Vite application and minimal NWS API adapter are implemented; local functional and responsive acceptance passed on December 1, 2026. Lance selected concept 5, Moonlit Horizon, from the eight delivered phone-first UI concepts. Its mountain-and-stars header, cool silver and slate palette, expandable night rows, and red-light mode define the [approved visual direction](DESIGN.md#approved-visual-direction). Lance subsequently authorized implementation; the interview and visual selection alone did not grant that authority. The [forecast plan](.thoth/changes/forecast-plan/plan.md) records that sequence. Open-Meteo lookup runs in the browser; NWS requests use the shared server handler. Lance authorized public Codex Sites hosting and clearnightsky.ailabs.com on December 1, with publication after future verified app updates. Current deployment evidence is in the [publication handoff](.thoth/changes/sites-publication/handoff.md). "What's Visible Tonight", including the Moon, planets, and events, is explicitly a later feature. Accounts, notifications, global coverage, light pollution, and advanced seeing/transparency remain outside the initial milestone.

See [Roadmap](ROADMAP.md) for the first implementation milestone and [Architecture](ARCHITECTURE.md) for defaults.
