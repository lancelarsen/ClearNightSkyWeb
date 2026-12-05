# Development

Owner: Developer.

## Current State

The repository contains a React/TypeScript/Vite app and a portable NWS API handler. Local development uses a Node wrapper; Codex Sites uses a Cloudflare Worker. The build toolchain requires Node >=24.0.0 and <25; the December 1 implementation session used Node 24.22.3 through a process-local PATH override. Check `node --version` and `npm --version` in the terminal that will run the commands. A PATH change in another terminal does not select the runtime here. Node is a development/build requirement, not a dependency of the deployed Worker.

## Local Commands

Install or select Node 24.22.3, then run these commands from the repository root:

| Command | Purpose |
|---|---|
| `npm ci` | Install the committed dependency versions |
| `npm run dev` | Start the local NWS API adapter and Vite together |
| `npm run dev:api` | Start the API adapter at 127.0.0.1:3001 |
| `npm run dev:web` | Start Vite separately |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check the TypeScript projects |
| `npm test` | Run Vitest domain, provider, storage, server, and component tests |
| `npm run build` | Type-check, build the Vite client, and bundle the Sites Worker into dist/server/index.js |
| `npm run preview` | Serve the built web bundle locally; the API adapter must also be running |

Vite normally starts on port 5173 and chooses another available port when necessary. The December 1 implementation session used 5174 because 5173 was occupied; use the URL printed by Vite for the current session. Development and preview proxy `/api` to port 3001. The server supports a `PORT` override, but changing it also requires updating the Vite proxy target. The local API listens only on loopback. Vite preview exercises the client and local Node adapter, not the Worker runtime.

Open-Meteo lookup runs in the browser. The server exposes fixed NWS point/grid routes, adds application identification, and caches responses in memory. No API key or environment file is required for the current local setup. See [API](API.md) for provider contracts.

Reference projects remain read-only inputs. Keep secrets outside Git. See [Testing](TESTING.md) and [Workflow](WORKFLOW.md) for acceptance and check-in requirements; command availability alone does not establish a passing check.

## Sites Build and Publication

The tracked .openai/hosting.json identifies the existing Site and deliberately omits static configuration. scripts/build-worker.mjs collects the Vite output, embeds text assets directly and PNG/WebP assets as base64, and bundles server/worker.ts with esbuild. It writes a self-contained Worker ES module to dist/server/index.js and copies the hosting manifest to dist/.openai/hosting.json. Unsupported asset extensions fail the build rather than silently omitting required content. Add an explicit content type and binary encoding choice before introducing another asset type.

The Worker serves both embedded assets and the existing /api/nws routes. It needs no Node runtime, filesystem, asset binding, API key, database, or account. Direct module tests verify its fetch contract; deployed smoke checks verify the actual platform. Do not treat a Vite preview or a module test as proof that deployment succeeded.

Follow [Publish Verified Updates](WORKFLOW.md#publish-verified-updates) and the installed Sites skill for source synchronization, packaging, saving, and deployment after verified app changes. Reuse the existing Site ID and pass temporary source credentials only through the supported helper's stdin. Do not put credentials in source, shell arguments, or configuration files. See [Operations](OPERATIONS.md#hosted-runtime-and-publication) for the runtime and recovery boundary.
