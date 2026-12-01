# Data

Owner: Architect.

## Domain Model

A Location contains an ID, display name, latitude, longitude, and observing IANA time zone. Forecast stores that location, weather intervals, NWS issue time, fetch time, and the NWS source marker. All timestamps are UTC epoch milliseconds. Cloud cover is a percentage, temperature is Celsius, and wind speed is kilometers per hour; missing values remain null. The adapter converts validated upstream units before producing this contract.

A Night is an observing-location evening date and local-noon-to-next-noon interval, including after-midnight hours. It contains astronomical-darkness intervals and status, weather/astronomy rows, qualifying windows, darker windows, alternatives, coverage status, and representative Moon illumination. Moon rows use illuminated fraction 0..1 and geometric altitude in degrees. ViewingWindow includes absolute start/end, duration, mean cloud cover, Moon contribution, internal rank score, and good/shorter/less-clear classification. See [Recommendation Rules](ARCHITECTURE.md#recommendation-rules).

Keep forecast and astronomical inputs traceable. Normalize intervals without changing their absolute timing. Distinguish absent, invalid, stale, and valid values. Never coerce missing cloud cover to zero.

## Storage and Privacy

src/services/storage.ts uses the versioned localStorage key clearnightsky.preferences.v1 with favorites, recent, and redMode fields. It validates coordinates and time zones and retains at most 20 favorites. Users can remove individual favorites and clear the list without accounts or cloud synchronization. An explicitly selected location becomes recent; browser geolocation is never automatically added as a favorite. Preference access/write failures leave session state usable and are reported by the interface. Forecasts remain in memory; provider cache expiration and freshness rules are documented separately in [API](API.md).

A location query or coordinates are sent to selected providers when the user requests a forecast. "Use My Location" requests permission on user action; do not silently retain precise browser location as a favorite. Explain location use in the product and avoid precise location in diagnostics. Thoth's private records remain external to the repository; see [Workflow](WORKFLOW.md).
