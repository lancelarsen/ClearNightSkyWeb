# ClearNightSky

ClearNightSky helps stargazers find the best nights and hours to view the sky using their location, weather, and cloud cover. Amateur astronomers, astrophotographers, and casual observers should be able to scan upcoming nights and choose a viewing window.

## Confirmed Direction

Lance authorized a fresh project using the desktop, MCP, original web, and mobile web projects as references on November 30, 2026. The source inventory is in [References](REFERENCES.md). This is a new implementation; reference code is not automatically copied or treated as tested.

The working project is D:/Dev/AI/ClearNightSky. Its repository is [ClearNightSkyWeb](https://github.com/lancelarsen/ClearNightSkyWeb), with main as the check-in branch. Lance selected Commit and Push for verified changes.

## Starting Scope

The setup default is a responsive web app, initially using US NWS coverage, following the two web references. Start with location search and confirmation, a seven-night view limited to available forecast data, hourly cloud cover and temperature, astronomical darkness, lunar information, viewing-window highlights, refresh, and freshness indicators. These are reference-derived starting requirements, not claims of implemented features.

Use cloud cover <=10% AND (moon below the horizon OR illumination <25%) as the initial clear, moon-favorable highlight rule. Explain this as a planning heuristic, not a guarantee of seeing, transparency, or safety. Keep unsupported or missing conditions explicit.

## Boundaries and Open Decisions

There is no application runtime yet. This setup establishes guides and Thoth coordination. Before broader coverage, Architect and Lance must select and assess a global forecast provider. Before release, Gatekeeper and Lance must select hosting and deployment policy. Saved locations, accounts, notifications, light pollution, seeing/transparency, and astronomy events remain future scope owned by Coordinator and Lance.

See [Roadmap](ROADMAP.md) for the first implementation milestone and [Architecture](ARCHITECTURE.md) for defaults.
