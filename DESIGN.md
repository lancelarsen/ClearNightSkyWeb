# Design

Owner: Designer.

## Reference Language

Use the mobile React app's location search and forecast page as the closest web reference, with the original Vite forecast grid for detailed night rows and cloud-cover legend. The desktop app is a secondary reference for the dark palette and dense forecast presentation. See [References](REFERENCES.md).

Observed source patterns include a deep navy background (#0a0e1a in the mobile and desktop sources), slate text and borders, a centered content area, compact location controls, clear loading and retry states, and night rows with hourly cells. The original web source uses green, yellow, orange, and red cloud-cover bands. These source observations have not yet been visually verified in a browser.

## Forecast Presentation

On November 30, 2026, Lance chose to lead with a "Best Time to Stargaze" recommendation and show the seven-night forecast grid underneath. Use this order for the forecast view while retaining the reference styling and state behavior.

Select the primary recommendation across all seven nights with available data, and highlight every other good night in the grid. Present clear nights as good for general stargazing and distinguish darker windows as best for faint objects. A bright moon alone should not make a clear night appear unsuitable for general stargazing.

Retain the reference-derived cloud-cover bands 0-10% Excellent, >10-25% Good, >25-50% Fair, and >50-100% Poor as defaults, not newly approved user thresholds. Pair color with numbers and text. Unknown data has a separate neutral state. Keep temperature separate from cloud-cover color. Use the initial darker-window heuristic in [Project](PROJECT.md#starting-scope) without treating it as the rule for all general stargazing.

Recommended windows must cover at least one continuous hour; longer windows rank higher when conditions are comparable. The exact score and meaning of comparable conditions remain open. Do not imply that a ranking formula has been approved or implemented.

Keep the initial location UI focused on lookup and confirmation for US locations, with no manual latitude/longitude fields. Investigate the prior lookup before choosing its replacement or reuse. Nominatim is an observed reference provider whose current policy review and final selection are pending.

Make moon conditions, darkness boundaries, location, local time zone, available forecast horizon, and update age understandable. Highlight favorable hours without implying guaranteed observing quality.

## Acceptance

Before implementation, run or open the reference web page and inspect it at desktop and narrow widths. Reuse matching controls, spacing, typography, and state behavior. Preserve usable touch targets, keyboard navigation, focus visibility, contrast, and readable horizontal grid scrolling. Verify at representative desktop and narrow widths, including 320px where feasible. Record the compared page and screenshots or observations.

No UI was built or visually accepted during setup. Designer owns choosing the exact reference composition before the first UI change. A browser comparison is required for material UI changes.
