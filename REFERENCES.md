# Reference Projects

Lance authorized these four projects as references for the new ClearNightSky application on November 30, 2026. Use their ideas and observed behavior; verify correctness and publication rights before copying source.

| Project | Inspected Source | Use |
|---|---|---|
| Desktop | D:/Dev/Vibe/ClearNightSky/ClearNightSky/MainWindow.xaml and Services/SolarCalculator.cs; [repository](https://github.com/lancelarsen/ClearNightSky) | Dark forecast presentation and historical solar calculations |
| MCP | D:/Dev/Vibe/ClearNightSkyMCP/src/index.ts; [repository](https://github.com/lancelarsen/ClearNightSkyMCP) | NWS point metadata, grid sky-cover series, interval parsing, and observing-condition concepts |
| Original Web | D:/Dev/AI/ClearNighSkyWeb/specs/001-clear-night-forecast/spec.md and src/; [repository](https://github.com/lancelarsen/ClearNighSkyWeb) | Seven-night requirements, lunar information, cloud-cover bands, and forecast rows |
| Mobile Web | [App.tsx](https://github.com/lancelarsen/ClearNightSkyMobile/blob/main/src/App.tsx) and [package.json](https://github.com/lancelarsen/ClearNightSkyMobile/blob/main/package.json) | React/TypeScript/Vite starting architecture, location search, loading, retry, and responsive page structure |

The original web repository name is ClearNighSkyWeb, missing the t in Night. The new repository is ClearNightSkyWeb. Keep those identities distinct.

## Observations to Reconcile

The original specification mentions the hourly forecast endpoint, but the inspected weather adapter fetches numerical sky cover from grid data. Preserve that distinction.

The original astronomy service falls back to nautical or civil twilight when astronomical darkness is unavailable. The new domain model must report the actual darkness state. The desktop solar calculator uses a sunrise/sunset zenith and clamps polar inputs; it is not an astronomical-darkness implementation to copy.

The original web interval parser accepts only a narrow PT-hours pattern, and several date operations use host-local time. The new implementation must support provider intervals and the observing location's time zone explicitly. The MCP duration parser is a useful comparison, not a validated replacement.

The mobile files were read through GitHub on November 30, 2026. App.tsx blob identity: fe83b5173e54ba7ae1766a1b3ea763fca124a2e7. package.json blob identity: e0ca4b9928091e370d9cce1c6349c49ca7eb8ee1. Local reference files were inspected without running their applications. No visual acceptance, live forecast correctness, or source-copy approval is implied.

## Capability Review

The delegated Researcher inspected all 16 required resources for the eight packaged procedures at Thoth source revision 85e73dd038e41a049f834ec9c80905f536827a1f. The selected baseline covers writing, continuity, skill discovery, debugging, verification, source-backed research, decision records, and Git hygiene.

Lance Writing remains overriding project guidance. Reuse the available React guidance when implementing React, applying Vite-relevant rules. A bounded comparison of [skills.sh](https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices) and the [owning Vercel source](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) found no demonstrated need to install another package. External main was not adopted or pinned.

CUA browser tools are exposed but were not exercised during setup. Chrome DevTools MCP is not exposed, and Playwright runtime readiness remains unverified. Before UI work, establish and exercise an available browser path. Readable skills alone do not prove their tools work.
