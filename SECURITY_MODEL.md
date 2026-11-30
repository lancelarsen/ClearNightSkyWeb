# Security Model

Owner: Security.

## Current Boundary

Setup creates documentation and managed agent guidance; it does not deploy a service or add application credentials. The repository is public. Keep secrets, precise personal locations, raw conversations, private setup captures, and local installation identities out of commits.

## Application Requirements

Treat geocoding and weather responses as untrusted data. Validate shapes, coordinates, units, and values. Render names and errors as text, not injected HTML. Use HTTPS, constrain external destinations, and review any future proxy for SSRF and abuse limits.

Request browser location only through an explicit user action. Minimize retention and logging. Do not add analytics, accounts, notification permissions, or paid services without resolving their product and privacy implications.

Review dependencies and lockfile changes before release. Publicly visible reference repositories do not automatically establish redistribution rights. Before copying private source or assets into this public repository, verify ownership, license, and intended publication scope; conceptual reference use is sufficient for setup.
