# Development

Owner: Developer.

## Current State

The repository now contains a React/TypeScript/Vite app and a minimal Node API adapter. The package requires Node >=24.0.0 and <25; the local implementation session uses Node 24.22.3 through a process-local PATH override. Check `node --version` and `npm --version` in the terminal that will run the commands. A PATH change in another terminal does not select the runtime here.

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
| `npm run build` | Type-check and build the web bundle into dist |
| `npm run preview` | Serve the built web bundle locally; the API adapter must also be running |

Vite normally starts on port 5173 and chooses another available port when necessary. The current development session uses 5174 because 5173 was occupied; use the URL printed by Vite. Development and preview proxy `/api` to port 3001. The server supports a `PORT` override, but changing it also requires updating the Vite proxy target. The API listens only on loopback. No deployment configuration or public hosting is established.

Open-Meteo lookup runs in the browser. The server exposes fixed NWS point/grid routes, adds application identification, and caches responses in memory. No API key or environment file is required for the current local setup. See [API](API.md) for provider contracts.

Reference projects remain read-only inputs. Keep secrets outside Git. See [Testing](TESTING.md) and [Workflow](WORKFLOW.md) for acceptance and check-in requirements; command availability alone does not establish a passing check.
