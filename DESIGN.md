# Design

Owner: Designer.

## Reference Language

Use the mobile React app's location search and forecast page as the closest web reference, with the original Vite forecast grid for detailed night rows and cloud-cover legend. The desktop app is a secondary reference for the dark palette and dense forecast presentation. See [References](REFERENCES.md).

Observed source patterns include a deep navy background (#0a0e1a in the mobile and desktop sources), slate text and borders, a centered content area, compact location controls, clear loading and retry states, and night rows with hourly cells. The original web source uses green, yellow, orange, and red cloud-cover bands. These source observations have not yet been visually verified in a browser.

## Forecast Presentation

On November 30, 2026, Lance chose to lead with a "Best Time to Stargaze" recommendation and show the seven-night forecast grid underneath. Use this order for the forecast view while retaining the reference styling and state behavior.

The December 1 interview confirms the hierarchy: a "Best Time to Stargaze" hero, other good nights, then the seven-night grid. Select across the whole available overnight forecast, including after midnight, and highlight every good night. Expand hourly detail inline. Clear bright-moon nights remain good for general stargazing; distinguish darker windows as best for faint objects.

Use a simple few-clouds default. The reference-derived cloud-cover bands 0-10% Excellent, >10-25% Good, >25-50% Fair, and >50-100% Poor remain unapproved numerical starting points. Pair color with numbers and text, and give unknown data a separate neutral state. Ranking considers clarity and darkness; temperature and wind appear only as comfort information. Do not present a scoring formula as user-approved.

Recommended windows require at least two continuous hours. Missing required data breaks continuity. The earlier one-hour requirement and clarity-only ranking order are superseded; see [Recommendation Defaults](.thoth/changes/forecast-plan/plan.md#recommendation-defaults) for the remaining technical choices.

Provide Open-Meteo city/state and ZIP lookup plus "Use My Location", with candidate selection or confirmation and no manual coordinate fields. Include multiple on-device favorites without an account. Geolocation permission denial or failure must leave manual place-name lookup available. [API](API.md#geocoding-and-astronomy) retains provider constraints and technical verification gaps.

Offer a regular dark-sky theme and a red-light night mode. Keep both modes readable and preserve the same hierarchy, controls, and state meaning; do not claim a physiological benefit without evidence.

Make moon conditions, darkness boundaries, location, local time zone, available forecast horizon, and update age understandable. Highlight favorable hours without implying guaranteed observing quality.

When no continuous window qualifies, use "No Good Nights Forecast" exactly. Show shorter or less-clear alternatives only with clear labels explaining why they do not qualify. Distinguish that state from incomplete data, provider errors, and no astronomical darkness, and keep the available grid useful.

## Approved Visual Direction

On December 1, 2026, Lance selected concept 5, **Moonlit Horizon**, from the eight delivered phone-first concepts. Use the [selected concept](docs/design/moonlit-horizon-concept.png) as the visual direction: a restrained mountain silhouette and starry-sky header, cool silver typography, dark slate forecast surfaces, expandable night rows, and a matching red-light mode. Keep the recommendation prominent above other good nights and the seven-night grid. The landscape supports the forecast rather than competing with it.

The concept's sample dates, viewing windows, weather values, and astronomy details are illustrative, not binding forecast logic or verified astronomical results. Preserve the confirmed product requirements when translating the image into components. The seven other concepts remain historical exploration, not competing specifications. "What's Visible Tonight" content belongs to a later milestone.

Concept selection approves visual direction only. It does not authorize application implementation or establish browser, accessibility, or functional acceptance.

## Acceptance

Before implementation, run or open the reference web page and inspect it at desktop and narrow widths. Reuse matching controls, spacing, typography, and state behavior. Preserve usable touch targets, keyboard navigation, focus visibility, contrast, and readable horizontal grid scrolling. Verify at representative desktop and narrow widths, including 320px where feasible. Record the compared page and screenshots or observations.

Moonlit Horizon is the approved visual direction; no application UI has been built or accepted in a browser. Designer owns translating the selected composition into responsive components while checking the predecessor references. A browser comparison is required for material UI changes.
