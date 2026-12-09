# ClearNightSky

Find the best nights and hours for stargazing using location, weather, and cloud cover.

Open [ClearNightSky](https://clearnightsky.ailabs.com). The app is public and requires no account. Its [Codex Sites address](https://clearnightsky.lancel2.chatgpt.site) serves the same release.

The React app follows the approved Moonlit Horizon design, with a seven-night forecast, two-hour viewing recommendations, hourly detail, local favorites, and red-light mode. Open-Meteo supplies US place lookup; NWS supplies weather through a shared NWS handler hosted with the app. Desktop and phone browser acceptance passed on December 1, 2026. Sites publication and custom-domain status are recorded in the [publication handoff](.thoth/changes/sites-publication/handoff.md).

Use Node 24, run `npm ci`, then `npm run dev`. See [Development](DEVELOPMENT.md) for ports, verification commands, and preview requirements.

Start with [Project](PROJECT.md), [References](REFERENCES.md), and [Roadmap](ROADMAP.md). Contributors and agents should read [AGENTS.md](AGENTS.md) and [Workflow](WORKFLOW.md).

## Daily Forecast with Blinky

ClearNightSky's read-only forecast tool gives your ChatGPT dot the next two observing nights for a US city and state or ZIP code. Codex Sites provisions a private ClearNightSky plugin for the site owner when the MCP-enabled build is published. In ChatGPT, find it under **Plugins** → **Personal** → **Created by you** and select **Install** or **Connect** if prompted.

After connecting the plugin, ask Blinky for a forecast once to confirm it can use ClearNightSky. Then adapt this example with your location and preferred time.

> Every morning at 8 a.m. Central, use ClearNightSky to check the next two observing nights for Madison, WI. Give me the cloud cover and best stargazing window for each night in local time. Tell me if there's no qualifying window or if the forecast is incomplete or unavailable.

Review the saved task and notification settings in **Scheduled** in ChatGPT. [ChatGPT Dot Scheduling](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot) · [Forecast Tool Contract](API.md#stargazing-forecast-mcp)
