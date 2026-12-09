# Forecast MCP for Blinky

ClearNightSky provides one read-only forecast tool through `/mcp` on the local Node adapter and the Sites Worker. The tool defaults to two observing nights for a caller-supplied US city and state or ZIP code. It reuses the public NWS handler, forecast normalization, and viewing-window calculations. Sites manages access to the hosted MCP plugin. The Worker does not use the caller identity, store a default location, or run a scheduler.

## Acceptance Checks

- Discover and call `get_stargazing_forecast` from both current and legacy Streamable HTTP clients. Verify two nights by default and an explicitly requested shorter horizon.
- Confirm the local time zone, provider issue time, missing-data behavior, and recommendation parity with the site. Reject invalid, oversized, and browser-origin requests before provider access.
- Publish to the existing public Site, confirm managed MCP provisioning, and smoke-check the live web forecast. Verify a connected tool call and daily scheduling in Blinky when the connection and task are available.

## Specialist Review

- Architect (`/root/architect`) recommended the shared forecast pipeline and verified common city queries can return prefix matches alongside the exact city.
- Security (`/root/security`) reviewed provider and transport limits. The final changes restore Linux package selectors and handle malformed local request conversion. The dependency audit reported zero advisories.
- QA (`/root/qa`) verified MCP 2026-07-28 through the Worker and legacy MCP through the Node listener. The integration tests verify two-night parity, partial coverage, the shared NWS cache, and bounded inputs.
- Documentation (`/root/documentation`) updated the forecast contract and Blinky connection guide.
- Gatekeeper (`/root/gatekeeper`) verified the public site and NWS routes before release and reviewed the hosted plugin acceptance and recovery requirements.

Live provider calls passed locally using Madison (ZIP 53703) and through the bundled Worker using Austin, TX. Blinky configuration requires a connected plugin and a forecast location. The guide includes a daily prompt.

## Release Verification

- Source commit `a622d8cf174e121ab96b3e9f92e0e91261f9a4be` was pushed to GitHub and the Site source repository. Node 24 passed 283 tests, the production build, and lint. The three MCP tests also passed after the final input normalization change.
- Sites version 57 deployed successfully with MCP enabled. Saved version `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_14192752834481918198e02b7c1ea91c`. Deployment `appgdep_6b18ddb337348191baa70507c5da034b`. The previous release was version 56.
- The public custom domain returned HTTP 200 for HTML, a built asset, and the live NWS points and grid APIs. The Site-managed MCP endpoint is `https://clearnightsky.lancel2.chatgpt.site/mcp`. It returned an OAuth challenge without authentication. Sites reported the personal plugin was already installed.
- The exact release Worker returned two live observing nights for a US city through a client pinned to MCP 2026-07-28.
- Blinky called the connected ClearNightSky tool successfully and returned matching cloud-cover and viewing-window results. ChatGPT Scheduled displayed the dot-owned daily task and its next occurrence. A scheduled occurrence had yet to run at check-in.
