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
| src/components/ForecastTable.tsx and ForecastTable.css | Always-visible five-track cards, pinned dates, and scrolling timeline |
| src/components/NightHighlights.tsx, SharedHighlights.tsx, and HighlightList.tsx | Date-specific and shared astronomy presentation |
| src/components/Settings.tsx | Settings, source credits, observing context, and installation controls |
| src/hooks/useNightHighlights.ts | Catalog refresh and shared per-night calculation inputs |
| src/domain/recommendations.ts | Green-window eligibility, ranking, and seven-night outlook |
| src/domain/astronomy.ts | Astronomy Engine darkness and lunar calculations |
| src/domain/night-highlights.ts | Local meteor visibility, close pairs, and deep-sky highlight calculations |
| src/domain/shared-highlights.ts | Shared identities with distinct per-night viewing information |
| src/domain/target-selection.ts and vespera-suitability.ts | Bounded target shortlist, continuous sessions, and instrument framing/scale assessment |
| src/domain/catalog-sources.ts | Versioned source response and catalog metadata contracts |
| src/domain/moon-phase.ts | Actual phase direction, illumination, names, and disk geometry |
| src/components/MoonPhaseIcon.tsx | Accessible phase SVG in regular and red themes |
| src/domain/intervals.ts | Forecast interval normalization |
| src/domain/time.ts | Observing dates and location-time-zone boundaries |
| src/domain/types.ts | Shared forecast contracts |
| src/services/providers.ts | Open-Meteo lookup and local NWS API client |
| src/services/storage.ts | On-device favorites and theme preferences |
| src/services/astronomy-catalog.ts | Browser catalog requests, validation, and caching |
| src/data/automatic-astronomy.json | Validated release fallback for astronomy imports |
| server/nws.ts | Shared Web API NWS handler, identification, cache, and response limits |
| server/astronomy.ts and astronomy-import.ts | Fixed-source catalog route, import validation, refresh, and fallback |
| server/api.ts | Local Node HTTP wrapper for shared NWS and astronomy handlers |
| server/worker.ts | Sites Worker routes and embedded text/binary asset serving |
| server/index.ts | Loopback API entry point |
| src/**/*.test.ts and src/App.test.tsx | Domain, provider, storage, and component fixtures |
| server/api.test.ts and server/worker.test.ts | Node/Worker routes, resource bounds, caching, and asset checks |
| scripts/build-worker.mjs | Bundle the Vite client and shared API handlers into the Sites Worker |
| scripts/refresh-astronomy.ts | Refresh the release fallback using the source parsers |
| docs/design/production-icon-exports.md | Retained icon crop and export provenance |
| .openai/hosting.json | Stable Sites project identity |
| public/moonlit-horizon.png | Generated decorative night-sky and mountain background |
| package.json and package-lock.json | Runtime requirements, scripts, and pinned dependencies |
| vite.config.ts | React, local API proxy, and Vitest configuration |

Reference repositories are cataloged in [References](REFERENCES.md), not copied into this project. Update this selective map when entrypoints or major subsystem boundaries change; detailed implementation contracts remain in [Architecture](ARCHITECTURE.md), [API](API.md), and [Data](DATA.md).
