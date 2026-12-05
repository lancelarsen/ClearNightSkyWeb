# Data

Owner: Architect.

## Domain Model

A Location contains an ID, display name, latitude, longitude, and observing IANA time zone. Forecast stores that location, weather intervals, NWS issue time, fetch time, and the NWS source marker. All timestamps are UTC epoch milliseconds. Cloud cover and precipitation probability are percentages, temperature is Celsius, and wind speed is kilometers per hour; missing values remain null. The adapter converts validated upstream units before producing this contract.

A Night is an observing-location evening date and local-noon-to-next-noon interval, including after-midnight hours. It contains full astronomicalDarkIntervals and remaining darkIntervals clipped to the current instant, darkness status, full-night weather and astronomy rows, qualifying windows, darker windows, coverage status, and representative Moon illumination. Coverage and recommendations count only the remaining darkness. Moon rows use illuminated fraction 0..1 and geometric altitude in degrees. Night also carries independent moonHorizonIntervals (aboveHorizon true, false, or null) and moonEvents (rise or set at an absolute instant). These describe apparent upper-limb horizon crossings with standard refraction and do not depend on weather coverage. ViewingWindow includes absolute start/end, duration, mean cloud cover, and Moon contribution for context. Compatibility fields for previous alternative suggestions remain empty in new forecasts. See [Recommendation Rules](ARCHITECTURE.md#recommendation-rules).

Keep forecast and astronomical inputs traceable. Normalize intervals without changing their absolute timing. Distinguish absent, invalid, stale, and valid values. Never coerce missing cloud cover to zero.

## Highlight Catalogs

`SkyCatalog` now comes from the automatic source adapter. The IMO importer preserves the source's published upcoming season, activity dates, and peak precision. Activity dates include the published final calendar date and use half-open intervals. Date-only peak nights must remain date labels, not precise local clock predictions. Radiant coordinates are optional; a profile without a verified coordinate frame retains its activity but cannot acquire a fabricated local radiant window. Do not extrapolate annual predictions into later years.

The OpenNGC importer normalizes supported galaxies, nebulae, and clusters from the main catalog and addendum. J2000 RA is in hours and declination in degrees. Optional angular dimensions are in arcminutes, and optional magnitude is V-band; missing values remain unknown. Unsupported types, duplicate references, and non-object records are excluded or rejected according to parser validation. A shortlist limits detailed observing calculations; the full catalog is not a promise that every listed target is suitable for Vespera II imaging. The older curated catalogs remain historical input rather than the runtime source of automatic target selection.

`src/data/automatic-astronomy.json` contains the validated release fallback, including compact OpenNGC rows, a content hash, IMO edition, fetch time, and a short meteor extract for the release's observing horizon. It is imported by the server, not the client bundle. Source metadata distinguishes bundled, live, cached, and unavailable records and records stale fallbacks without replacing their accepted-fetch timestamp with a failed-check timestamp. Catalog identity and source timing are separate from NWS forecast issue/fetch time and app publication version.

OpenNGC is attributed to Mattia Verga and contributors under CC BY-SA 4.0. The copied license is in `public/OpenNGC-license.txt`; retain attribution, license, source identity, and transformation provenance when refreshing or redistributing the normalized data. The importer derives display names, supported type categories, and coordinate/unit representations from the upstream tables.

`meteorCoverageIntervals` describes the applicable intervals of selected imported records, including gaps. The legacy single `meteorCoverage` field is not evidence that intervening dates are covered. Neither field claims a complete census of meteor showers. Invalid or expired data must produce an unavailable/partial state rather than a claim that no events occur.

`NightHighlights` is separate from `Night` and never mutates weather or recommendations. It carries local observing windows, source precision, safe HTTPS links, calculation state, and meteor applicability. Deep-sky ordering may prefer known green-cloud and Moon-below-horizon overlap while retaining full astronomical windows. Missing weather contributes no preference; it is not treated as clear. See the [automatic-source handoff](.thoth/changes/automatic-astronomy/architecture.md) and [calculation contract](ARCHITECTURE.md#nightly-sky-highlights).

## Storage and Privacy

src/services/storage.ts uses the versioned localStorage key clearnightsky.preferences.v1 with favorites, recent, redMode, locationMode, and searchQuery fields. locationMode is geolocation, search, or favorites; searchQuery preserves at most 100 characters. Existing v1 data remains compatible: absent or invalid modes default to geolocation, absent or non-text queries become empty, and valid favorites, recent location, and red mode are preserved. Fresh preferences default to geolocation without inventing a saved location.

The adapter validates coordinates and time zones and retains at most 20 favorites. Users can remove individual favorites. Saved locations stay in the browser. A selected or automatically resolved location becomes recent; browser geolocation is never automatically added as a favorite. Preference access/write failures leave session state usable and are reported by the interface. Forecasts remain in memory; provider cache expiration and freshness rules are documented separately in [API](API.md).

A location query or coordinates are sent to selected providers to resolve the active forecast. The compact location-bar request supersedes the earlier action-only geolocation and always-confirm policy: fresh launches default to automatic browser geolocation, subject to the browser's permission decision, and remembered search or favorites mode suppresses automatic geolocation. A resolved GPS location or a single search match loads directly; multiple matches require selection. Keep search available after location denial or failure. Explain location use in the product and avoid precise location in diagnostics. Thoth's private records remain external to the repository; see [Workflow](WORKFLOW.md).
