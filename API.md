# API

Owner: Architect.

## Forecast Boundary

Lance selected US-only coverage with the National Weather Service as the sole weather provider during the project interview. Geocoding resolves place names and is a separate decision from weather sourcing.

The reference implementations use https://api.weather.gov. Resolve point metadata from /points/{latitude},{longitude}, then follow the returned forecastGridData URL for skyCover and temperature time series. Hourly summaries may supplement this data; do not infer cloud-cover percentages from short forecast prose.

This records inspected reference behavior, not a current live API acceptance result. Before implementation, Researcher must verify official NWS documentation, identification/header policy, browser access, coverage, units, update semantics, retry behavior, and rate guidance. Architect owns the resulting adapter contract.

## Geocoding and Astronomy

Lance confirmed that the initial app is free and non-commercial. Select the mobile predecessor's Open-Meteo geocoding approach for US city/state and ZIP lookup, with candidate selection and confirmation and no manual latitude/longitude entry. NWS remains the sole weather provider. The original web and desktop implementations use Nominatim; that alternative is not selected. The December 1 interview adds "Use My Location" to the initial flow: request browser geolocation only after that explicit action, confirm the resolved location, and keep place-name lookup available after denial, failure, or unsupported access.

Research on November 30, 2026 verified the mobile service's Open-Meteo lookup and NWS weather composition. Read-only lookups for Austin, TX; Springfield, IL; and 53703 returned matching US places. The [current geocoding contract](https://open-meteo.com/en/docs/geocoding-api) uses countryCode=US, unlike the predecessor's country_code parameter. Validate country and offer candidate city/state matches. Browser behavior remains untested. The [free service terms](https://open-meteo.com/en/terms) limit use to non-commercial applications, matching the confirmed initial scope. Reassess provider terms before adding commercial use. Keep location attribution separate from NWS weather attribution.

The [public Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) requires informed developer selection, application-wide request limits, identification, attribution, and no API-backed autocomplete. Do not silently use it as a fallback.

During the first technical slice, verify browser access and required provider identification, attribution, caching, request limits, and retry behavior. Architect will choose direct browser adapters or a minimal server adapter from that evidence. Cancel superseded searches and reuse valid cached results to avoid duplicate requests. Record cache lifetimes and identification configuration before live integration; a browser header assumption from an old implementation is not proof of compliance. See the [forecast plan](.thoth/changes/forecast-plan/plan.md#implementation-slices).

The original web project uses SunCalc. Verify the selected library version and its time/date semantics before reuse; compare calculations with independent cases. No external astronomy service is required by the current setup.

## Error and Compatibility Rules

Validate coordinates and provider shapes. Use bounded retry/backoff for transient failures, cancellation for superseded searches, and explicit errors for unsupported coverage. Preserve missing values and forecast horizon. Do not invent data after the provider's last interval.

No public application API exists. Architect must define versioning and compatibility before external consumers or a server API are introduced.
