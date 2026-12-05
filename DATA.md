# Data

Owner: Architect.

## Domain Model

A Location contains an ID, display name, latitude, longitude, and observing IANA time zone. Forecast stores that location, weather intervals, NWS issue time, fetch time, and the NWS source marker. All timestamps are UTC epoch milliseconds. Cloud cover and precipitation probability are percentages, temperature is Celsius, and wind speed is kilometers per hour; missing values remain null. The adapter converts validated upstream units before producing this contract.

A Night is an observing-location evening date and local-noon-to-next-noon interval, including after-midnight hours. It contains full astronomicalDarkIntervals and remaining darkIntervals clipped to the current instant, darkness status, full-night weather and astronomy rows, qualifying windows, darker windows, coverage status, and representative Moon illumination. Coverage and recommendations count only the remaining darkness. Moon rows use illuminated fraction 0..1 and geometric altitude in degrees. Night also carries independent moonHorizonIntervals (aboveHorizon true, false, or null) and moonEvents (rise or set at an absolute instant). These describe apparent upper-limb horizon crossings with standard refraction and do not depend on weather coverage. ViewingWindow includes absolute start/end, duration, mean cloud cover, and Moon contribution for context. Compatibility fields for previous alternative suggestions remain empty in new forecasts. See [Recommendation Rules](ARCHITECTURE.md#recommendation-rules).

Keep forecast and astronomical inputs traceable. Normalize intervals without changing their absolute timing. Distinguish absent, invalid, stale, and valid values. Never coerce missing cloud cover to zero.

## Highlight Catalogs

`src/data/meteor-showers.ts` holds a selected set of year-specific IMO meteor facts for 2026 and 2027. Activity dates include the published final calendar date and are represented as half-open UTC intervals. A nominal peak can be a single instant; day-only and range predictions retain their uncertainty. Rounded radiants use an explicit approximate J2000 convention without seasonal drift. Do not extrapolate these annual peaks into later years. Extend the verified coverage only after reviewing the next source calendar.

`src/data/sky-catalog.ts` holds twelve curated Messier imaging candidates with NASA HEASARC positions and angular sizes, original descriptions, source links, and Vespera II framing notes. RA is in hours and declination in degrees. Catalog review date is separate from forecast fetch/issue time and app publication version.

`NightHighlights` is separate from `Night` and never mutates weather or recommendations. It carries local observing windows, source precision, safe HTTPS links, calculation state, and meteor coverage. A missing or expired source does not mean the sky has no events. See the [research record](.thoth/changes/nightly-highlights/research.md) for source provenance and the [calculation contract](ARCHITECTURE.md#nightly-sky-highlights) for filtering.

## Storage and Privacy

src/services/storage.ts uses the versioned localStorage key clearnightsky.preferences.v1 with favorites, recent, redMode, locationMode, and searchQuery fields. locationMode is geolocation, search, or favorites; searchQuery preserves at most 100 characters. Existing v1 data remains compatible: absent or invalid modes default to geolocation, absent or non-text queries become empty, and valid favorites, recent location, and red mode are preserved. Fresh preferences default to geolocation without inventing a saved location.

The adapter validates coordinates and time zones and retains at most 20 favorites. Users can remove individual favorites. Saved locations stay in the browser. A selected or automatically resolved location becomes recent; browser geolocation is never automatically added as a favorite. Preference access/write failures leave session state usable and are reported by the interface. Forecasts remain in memory; provider cache expiration and freshness rules are documented separately in [API](API.md).

A location query or coordinates are sent to selected providers to resolve the active forecast. The compact location-bar request supersedes the earlier action-only geolocation and always-confirm policy: fresh launches default to automatic browser geolocation, subject to the browser's permission decision, and remembered search or favorites mode suppresses automatic geolocation. A resolved GPS location or a single search match loads directly; multiple matches require selection. Keep search available after location denial or failure. Explain location use in the product and avoid precise location in diagnostics. Thoth's private records remain external to the repository; see [Workflow](WORKFLOW.md).
