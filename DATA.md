# Data

Owner: Architect.

## Domain Model

A Location contains coordinates, display name, observing time zone, and provider mapping. A Night is an observing-location evening date and its actual darkness interval. Hourly Forecast values retain absolute instants, sky cover, temperature and units, source issue time, fetch time, and missing-data status. Moon Data includes illumination, altitude or horizon state, phase, and relevant rise/set events. Viewing Windows contain contiguous qualifying intervals and the rule that selected them.

Keep forecast and astronomical inputs traceable. Normalize intervals without changing their absolute timing. Distinguish absent, invalid, stale, and valid values. Never coerce missing cloud cover to zero.

## Storage and Privacy

No application database or account store is selected. Start with in-memory forecasts. Persistent favorites and caching require an explicit design with expiration and clear-user-data behavior before implementation.

A location query or coordinates are sent to selected providers when the user requests a forecast. Explain this in the product when implemented. Avoid precise location in diagnostics. Thoth's private records remain external to the repository; see [Workflow](WORKFLOW.md).
