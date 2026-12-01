# API

Owner: Architect.

## Forecast Boundary

Lance selected US-only coverage with the National Weather Service as the sole weather provider during the project interview. Geocoding resolves place names and is a separate decision from weather sourcing.

The reference implementations use https://api.weather.gov. Resolve point metadata from /points/{latitude},{longitude}, then follow the returned forecastGridData URL for skyCover and temperature time series. Hourly summaries may supplement this data; do not infer cloud-cover percentages from short forecast prose.

This records inspected reference behavior, not a current live API acceptance result. Before implementation, Researcher must verify official NWS documentation, identification/header policy, browser access, coverage, units, update semantics, retry behavior, and rate guidance. Architect owns the resulting adapter contract.

## Geocoding and Astronomy

Use the predecessor lookup as the starting point rather than requiring manual latitude/longitude entry. The original web and desktop implementations use Nominatim; the mobile implementation uses Open-Meteo geocoding. Current provider policy and the final selection remain subject to interview review. Verify terms, coverage, attribution, rate limits, and privacy before implementation. Browser geolocation is optional and requires user action and permission.

Research on November 30, 2026 verified the mobile service's Open-Meteo lookup and NWS weather composition. Read-only lookups for Austin, TX; Springfield, IL; and 53703 returned matching US places. The [current geocoding contract](https://open-meteo.com/en/docs/geocoding-api) uses countryCode=US, unlike the predecessor's country_code parameter. Validate country and offer candidate city/state matches. Browser behavior remains untested. The [free service terms](https://open-meteo.com/en/terms) limit use to non-commercial applications; resolve intended commercial use before selecting it. Keep location attribution separate from NWS weather attribution.

The [public Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) requires informed developer selection, application-wide request limits, identification, attribution, and no API-backed autocomplete. It is an alternative to review, not an automatically adopted fallback. Researcher recommends the mobile lookup approach if the app qualifies for free non-commercial use.

The original web project uses SunCalc. Verify the selected library version and its time/date semantics before reuse; compare calculations with independent cases. No external astronomy service is required by the current setup.

## Error and Compatibility Rules

Validate coordinates and provider shapes. Use bounded retry/backoff for transient failures, cancellation for superseded searches, and explicit errors for unsupported coverage. Preserve missing values and forecast horizon. Do not invent data after the provider's last interval.

No public application API exists. Architect must define versioning and compatibility before external consumers or a server API are introduced.
