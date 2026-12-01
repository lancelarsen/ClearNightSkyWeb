# ClearNightSky

Find the best nights and hours for stargazing using location, weather, and cloud cover.

Open [ClearNightSky](https://clearnightsky.ailabs.com). The app is public and requires no account. Its [Codex Sites address](https://clearnightsky.lancel2.chatgpt.site) serves the same release.

The React app follows the approved Moonlit Horizon design, with a seven-night forecast, two-hour viewing recommendations, hourly detail, local favorites, and red-light mode. Open-Meteo supplies US place lookup; NWS supplies weather through a shared NWS handler hosted with the app. Desktop and phone browser acceptance passed on December 1, 2026. Sites publication and custom-domain status are recorded in the [publication handoff](.thoth/changes/sites-publication/handoff.md).

Use Node 24, run `npm ci`, then `npm run dev`. See [Development](DEVELOPMENT.md) for ports, verification commands, and preview requirements.

Start with [Project](PROJECT.md), [References](REFERENCES.md), and [Roadmap](ROADMAP.md). Contributors and agents should read [AGENTS.md](AGENTS.md) and [Workflow](WORKFLOW.md).
