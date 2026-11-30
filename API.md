# API

Owner: Architect.

## Forecast Boundary

The reference implementations use https://api.weather.gov. Resolve point metadata from /points/{latitude},{longitude}, then follow the returned forecastGridData URL for skyCover and temperature time series. Hourly summaries may supplement this data; do not infer cloud-cover percentages from short forecast prose.

This records inspected reference behavior, not a current live API acceptance result. Before implementation, Researcher must verify official NWS documentation, identification/header policy, browser access, coverage, units, update semantics, retry behavior, and rate guidance. Architect owns the resulting adapter contract.

## Geocoding and Astronomy

Select and verify a geocoding provider before implementing search, including terms, coverage, attribution, rate limits, and privacy. Do not silently adopt a predecessor's third-party endpoint. Browser geolocation is optional and requires user action and permission.

The original web project uses SunCalc. Verify the selected library version and its time/date semantics before reuse; compare calculations with independent cases. No external astronomy service is required by the current setup.

## Error and Compatibility Rules

Validate coordinates and provider shapes. Use bounded retry/backoff for transient failures, cancellation for superseded searches, and explicit errors for unsupported coverage. Preserve missing values and forecast horizon. Do not invent data after the provider's last interval.

No public application API exists. Architect must define versioning and compatibility before external consumers or a server API are introduced.
