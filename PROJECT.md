# ClearNightSky

Owner: Coordinator. Read for product scope and priorities. Update when approved product decisions change.

ClearNightSky helps casual stargazers and telescope users find the best nights and hours to view the sky using their location, weather, and cloud cover. Users should be able to scan upcoming nights and choose a viewing window.

## Confirmed Direction

Lance authorized a fresh project using the desktop, MCP, original web, and mobile web projects as references on November 30, 2026. The source inventory is in [References](REFERENCES.md). This is a new implementation; reference code is not automatically copied or treated as tested.

The working project is D:/Dev/AI/ClearNightSky. Its repository is [ClearNightSkyWeb](https://github.com/lancelarsen/ClearNightSkyWeb), with main as the check-in branch. Lance selected Commit and Push for verified changes. The initial app will be free and non-commercial.

## Starting Scope

The December 1, 2026 interview confirms US-only coverage with NWS as the sole weather provider. The responsive web app leads with "Best Time to Stargaze" recommendations selected across the upcoming seven nights, followed by seven always-visible Night Cards. Each card aligns Cloud, Temp, Wind, Precip, and Moon tracks over the full astronomical night, including hours after midnight, with missing weather shown as unknown. The [authorized five-track refinement](.thoth/changes/forecast-table-concepts/handoff.md#authorized-implementation-december-3) replaced inline hourly expansion. Location lookup, astronomical darkness, lunar information, refresh, and freshness indicators remain part of the app.

The recommendation lists the clearest window per qualifying observing night. Every hour of a window must be astronomically dark and have 10% cloud cover or less. Keep the two-hour continuous minimum, rank by average cloud cover, and prefer the longer window and then the earlier start on ties. Percent illumination, Moon horizon, precipitation, wind, and temperature remain visible for planning.

Missing darkness or cloud data breaks a viewing window. When the forecast has nighttime data but no window qualifies, use "No Excellent Viewing Windows This Week." Keep the broader cloud forecast available. See [Recommendation Rules](ARCHITECTURE.md#recommendation-rules).

Provide a single-row Use My Location / Search / Favorites selector with no manual coordinate fields. Default to automatic browser geolocation on first launch, remember the selected mode locally, automatically load a single search match or resolved device location, and ask users to choose when a search returns multiple matches. Retain Open-Meteo for place-name lookup and NWS for weather. Support multiple favorites stored on the device without an account. Offer a red-light night mode alongside the regular dark-sky theme. See [API](API.md#geocoding-and-astronomy) and [Data](DATA.md#storage-and-privacy) for provider and storage boundaries.

## Boundaries and Open Decisions

The React/Vite application and shared NWS API adapter are implemented. The first local functional and responsive acceptance passed on December 1, 2026; that historical result does not verify later revisions. Lance selected concept 5, Moonlit Horizon, from eight phone-first UI concepts. Its mountain-and-stars artwork, cool silver and slate palette, and red-light mode remain the [approved visual direction](DESIGN.md#approved-visual-direction); the subsequent five-track refinement supersedes its expandable rows and large hero. Lance separately authorized implementation, as recorded in the [forecast plan](.thoth/changes/forecast-plan/plan.md).

Open-Meteo lookup runs in the browser; NWS requests use the shared server handler. Lance authorized public Codex Sites hosting and clearnightsky.ailabs.com on December 1, with publication after future verified app updates. The [initial publication handoff](.thoth/changes/sites-publication/handoff.md) records first deployment; each later application task retains its own publication receipt. Lance authorized [nightly astronomy highlights](.thoth/changes/nightly-highlights/handoff.md) on December 4 and [automatic astronomy sources](.thoth/changes/automatic-astronomy/handoff.md) on December 5. These supply sourced meteor activity, calculated Moon/planet pairings, and [Vespera II target suggestions](.thoth/changes/vespera-suitability/handoff.md). Accounts, notifications, global coverage, light pollution, and advanced seeing/transparency remain outside the initial milestone.

See [Roadmap](ROADMAP.md) for the first implementation milestone and [Architecture](ARCHITECTURE.md) for defaults.
