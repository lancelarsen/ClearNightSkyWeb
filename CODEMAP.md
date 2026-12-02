# Code Map

Owner: Documentation.

## Current Files

| Path | Purpose |
|---|---|
| AGENTS.md | Project instructions and managed Thoth routes |
| PROJECT.md | Product intent and scope |
| REFERENCES.md | Prior codebases and observed differences |
| ARCHITECTURE.md | Starting architecture and correctness boundaries |
| DESIGN.md | UI references and visual acceptance |
| CONVENTIONS.md | Coding and writing conventions |
| DEVELOPMENT.md | Runtime selection and local commands |
| TESTING.md | Verification requirements |
| WORKFLOW.md | Coordination and commit/push policy |
| API.md | External service contracts |
| DATA.md | Domain and privacy model |
| SECURITY_MODEL.md | Trust boundaries |
| OPERATIONS.md | Release and operational requirements |
| LEARNINGS.md | Curated decision workflow |
| ROADMAP.md | Next milestones |
| .agents/skills/ | Managed project skill files when installed |
| .thoth/ | Managed metadata, charters, and excluded local state |

## Application Files

| Path | Purpose |
|---|---|
| src/App.tsx | Location, favorites, recommendations, night rows, and application states |
| src/styles.css | Moonlit Horizon styling and red-light mode |
| src/main.tsx | React entry point |
| src/domain/recommendations.ts | Window eligibility, ranking, alternatives, and seven-night outlook |
| src/domain/astronomy.ts | Astronomy Engine darkness and lunar calculations |
| src/domain/moon-phase.ts | Actual phase direction, illumination, names, and disk geometry |
| src/components/MoonPhaseIcon.tsx | Accessible phase SVG in regular and red themes |
| src/domain/intervals.ts | Forecast interval normalization |
| src/domain/time.ts | Observing dates and location-time-zone boundaries |
| src/domain/types.ts | Shared forecast contracts |
| src/services/providers.ts | Open-Meteo lookup and local NWS API client |
| src/services/storage.ts | On-device favorites and theme preferences |
| server/nws.ts | Shared Web API NWS handler, identification, cache, and response limits |
| server/api.ts | Local Node HTTP wrapper for the shared NWS handler |
| server/worker.ts | Sites Worker routes and embedded text/binary asset serving |
| server/index.ts | Loopback API entry point |
| src/**/*.test.ts and src/App.test.tsx | Domain, provider, storage, and component fixtures |
| server/api.test.ts and server/worker.test.ts | Node/Worker routes, resource bounds, caching, and asset checks |
| scripts/build-worker.mjs | Bundle the Vite client and NWS handler into the Sites Worker |
| .openai/hosting.json | Stable Sites project identity |
| public/moonlit-horizon.png | Generated decorative night-sky and mountain background |
| package.json and package-lock.json | Runtime requirements, scripts, and pinned dependencies |
| vite.config.ts | React, local API proxy, and Vitest configuration |

 Reference repositories are cataloged in [References](REFERENCES.md), not copied into this project.
