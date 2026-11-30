# Architecture

Owner: Architect.

## Starting Approach

Use React, TypeScript, and Vite for a responsive browser application, following the mobile reference. This is a reversible setup default; no packages have been installed and no version is selected. Verify supported versions at implementation time and commit a lockfile.

Separate presentation components, forecast and geocoding adapters, astronomy calculations, interval normalization, and viewing-window selection. Pure calculations should accept explicit coordinates, instants, and time zone context. Keep provider payloads out of presentation components.

NWS is the initial reference provider for US coverage. Resolve point metadata and use grid time series for numerical sky cover; the old specification's hourly endpoint alone is not a sufficient sky-cover contract. See [API](API.md).

## Correctness Boundaries

Use absolute instants internally and the observing location's IANA time zone for night grouping and labels. Never silently substitute the browser time zone or New York. Missing time-zone metadata needs an explicit unresolved state or a verified resolution strategy.

Represent no astronomical darkness, continuous darkness, and unavailable calculations separately. Do not relabel nautical or civil twilight as astronomical darkness. Unknown forecast values are not clear skies.

Avoid adding a server, database, accounts, or global state framework until a concrete requirement warrants it. Architect owns any proxy decision after testing browser access and provider policy. Security reviews added server and data boundaries.
