# Data

Owner: Architect.

## Domain Model

A Location contains coordinates, display name, observing time zone, and provider mapping. A Night is an observing-location evening date and its overnight interval, including hours after midnight. Hourly Forecast values retain absolute instants, sky cover, temperature and wind with units, source issue time, fetch time, and missing-data status. Moon Data includes illumination, altitude or horizon state, phase, and relevant rise/set events. Viewing Windows contain contiguous qualifying intervals and the rule that selected them; recommendations require at least two continuous hours. Clarity and darkness drive ranking, while temperature and wind remain comfort information.

Keep forecast and astronomical inputs traceable. Normalize intervals without changing their absolute timing. Distinguish absent, invalid, stale, and valid values. Never coerce missing cloud cover to zero.

## Storage and Privacy

Support multiple on-device favorite locations without an account or cloud synchronization. Store only the location fields needed to recall a favorite, with a way to remove individual favorites and clear saved locations. Architect owns the browser-storage format, versioning, and behavior when storage is unavailable before implementation. Start with in-memory forecasts; cache expiration and freshness rules remain a separate technical decision. Persist a theme preference locally only through the same reviewed storage design.

A location query or coordinates are sent to selected providers when the user requests a forecast. "Use My Location" requests permission on user action; do not silently retain precise browser location as a favorite. Explain location use in the product and avoid precise location in diagnostics. Thoth's private records remain external to the repository; see [Workflow](WORKFLOW.md).
