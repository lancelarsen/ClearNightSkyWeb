# Moonlit Horizon Design Review

## Scope and Sources

Designer inspected the approved [Moonlit Horizon concept](../../../docs/design/moonlit-horizon-concept.png), the current design authority, and both web predecessors on December 1, 2026. The approved image is the composition reference; its sample dates, conditions, moon graphic, and viewing windows are illustrative.

The mobile reference is private repository lancelarsen/ClearNightSkyMobile at commit 92a7c1c1775f72b362515001a808f116096b3a09. An isolated ignored checkout under .thoth/local/reference-mobile was built and served on 127.0.0.1:4176. The original reference was inspected from an isolated copy of its existing dist output on 127.0.0.1:4175. Neither predecessor working tree was modified. Reference dependency installation reported existing vulnerabilities; those packages are not a dependency selection or security acceptance for the new app.

## Actual Browser Evidence

Chrome through CUA was used; the in-app browser was unavailable. The mobile reference was inspected at 1440 by 1000, 390 by 844, and 320 by 800. A Madison, Wisconsin lookup completed and displayed seven forecast rows. This verifies the reference presentation, not the correctness of its astronomy or rankings. Its landing, disabled loading controls, returned forecast, legend, refresh control, and horizontal hourly overflow were observed.

The original reference was inspected at 1440 by 1000 and 390 by 844. Its search, landing, loading, and inline error with Try Again were observed. The live lookup failed with Failed to fetch, so its populated grid was source-inspected rather than browser-verified. Source inspection covered forecast-grid.js, night-row.js, hour-cell.js, and styles.css. The mobile reference supplies the actual populated-grid comparison.

Browser screenshots are retained in ignored local evidence:

- .thoth/local/design-reference/mobile-reference-390.jpg
- .thoth/local/design-reference/mobile-reference-1440.jpg

The viewport override was reset. Static servers remain loopback-only for follow-up comparison. These reference checks do not accept the new application, which still requires its own final browser review.

## Observed Reference Patterns

The mobile page uses a deep navy #0a0e1a canvas, slate surfaces and borders, cool near-white text, rounded controls, 16px narrow page gutters, and a centered desktop content region of about 1152px. The search form is a distinct input and explicit Search button. Empty input and loading disable Search; loading replaces the label. The landing message is centered, and forecast refresh sits beside the update timestamp on desktop and wraps below the location on narrow screens.

Night cards have roughly 8px corners and subtle borders. Their headers show dates and lunar context; hourly cells are about 72px wide with numerical cloud cover over temperature. Each row owns its horizontal scrolling rather than widening the entire page. The cloud legend wraps. Color is paired with text and percentages.

At 320px the mobile search form clips its Search button. The new app must fix this with min-width: 0 on the input and a stacked or wrapping form at the smallest breakpoint. Do not reproduce the cramped lunar-header labels or tiny hourly labels when the new inline panel has room to use clearer spacing.

## Implementation Specification

Use the approved Moonlit Horizon composition while retaining the observed control and state patterns:

1. A compact ClearNightSky masthead and an explicit Red Mode toggle.
2. Current location and favorite control, followed by city/ZIP search and Use My Location. Keep a visible text label or accessible name on every icon control. Favorites are on-device and have clear selection/removal actions.
3. A wide starry-sky and layered mountain hero containing Best Time to Stargaze, the recommended night and local-time window, a short condition explanation, and a distinct darker-hours label when available. Do not let the landscape obscure the text. A decorative moon must not imply a forecast phase or altitude; prefer the real phase in labeled lunar context or omit the decoration.
4. Other Good Nights immediately below the hero, followed by Seven-Night Forecast. Highlight all qualifying nights with text badges as well as border/background treatment.
5. Full-width night-header buttons expand their hourly content inline, with aria-expanded, visible focus, and a chevron. Use a compact two-line mobile header rather than squeezing date, status, and window into one line. The selected/best row may open initially; every row remains independently accessible.
6. Hourly content scrolls horizontally within the expanded panel, with hours, cloud percentages, temperature, wind, and separate darkness/lunar meaning. Keep missing values explicit and include the location time zone near the forecast.
7. Refresh and data freshness are visible without dominating the recommendation. Loading, retry, missing-data, and No Good Nights Forecast states retain the page structure and explain the next useful action.

## Proposed Tokens and Responsive Rules

These are implementation starting values derived from the approved direction, not pixel measurements promised by the image:

| Token | Starting Value |
|---|---|
| Canvas | #080e16 to #0a0e1a |
| Raised Surface | #17212f |
| Secondary Surface | #202c3b |
| Border | #455366, softened where decorative |
| Main Text | #eef2f6 |
| Secondary Text | #b4c0ce |
| Best Accent | Muted mint, with a Best label |
| Other Good Accent | Cool sky blue, with a Good label |
| Focus | A distinct light blue ring with offset |
| Surface Corners | 10-14px |
| Control Height | At least 44px |
| Narrow Gutters | 16px, reducing only where needed at 320px |
| Spacing | 8px base with 12, 16, 24, and 32px group gaps |
| Type | System sans-serif; 16px input/body, 13-14px secondary text, fluid 30-44px hero window |

At phone widths, use one column, fluid hero typography, wrapped utility controls, and contained hourly scrolling. At 320px, stack search/actions as needed and wrap the masthead toggle. At desktop widths, keep a centered bounded content area and preserve hero-before-grid reading order. Do not turn the seven nights into seven narrow columns. Additional width should improve header alignment and hourly visibility.

Red Mode must use a near-black red canvas, dark burgundy surfaces, and readable muted red text/borders across every control, badge, icon, and state. Preserve the same semantic labels; do not rely on green/blue accents in that mode. Check actual text/background contrast and keyboard focus after implementation. The selected image is not evidence of night-vision effectiveness or accessibility compliance.

## Final UI Acceptance Still Required

Compare the implemented app with this approved composition and the inspected mobile reference at desktop, 390px, and 320px. Exercise night expansion, horizontal hourly scrolling, location search, favorites, red mode, keyboard focus, loading, error/retry, refresh, incomplete coverage, and no-good-night alternatives. Check that date/window text never clips, touch targets remain usable, and the whole page does not scroll horizontally. Record final screenshots and actual behavior before claiming UI completion.

## Independent Working-App Review

Designer independently reviewed the working app at 127.0.0.1:5174 in a separate Chrome CUA tab on December 1. At 390 by 844 and 1440 by 1000, the layout follows Moonlit Horizon: compact location controls, a restrained stars-and-mountains hero, large recommendation date/window, and slate expandable forecast rows. The mobile reference's search clipping is not reproduced at 390px. Root separately reported a 320px overflow check; this paragraph does not substitute for that evidence.

A live Madison forecast displayed one qualifying night and a populated expanded row. The desktop content width measured 1040px within a 1440px viewport; document width was 1425px including the browser's vertical scrollbar allowance, with no page-width overflow. The expanded mobile row keeps hourly cells in their own horizontally scrolling region. The current live conditions did not exercise an Other Good Nights panel or darker-window tag; those need fixture or other-location acceptance by QA.

Red Mode was visually checked on the hero, location controls, forecast rows, expanded hourly cells, and footer. Computed Search background was rgb(241, 163, 153) and Use My Location background was rgb(28, 9, 11), confirming that both controls changed with the full palette. Root's earlier blue-control screenshot was not reproducible in the settled state. Focus was visible on the mode toggle. Stylesheet review identified outward focus outlines clipped by overflow-hidden night/favorite surfaces; inset offsets were added for those controls.

The original hero labeled a Monday evening night with a 12 AM window that actually falls Tuesday morning. Root corrected the window suffix to Next Morning and clarified the generic moonlight note. Designer recommended a separate smaller actual-calendar-date note under the large hero window so the temporal explanation remains explicit without becoming a second bold headline. The optional window-day-note style supports this component correction; root owns its markup and verification.

Evidence is retained under .thoth/local/design-review as app-dark-390.jpg, app-dark-1440.jpg, and app-red-390.jpg. These screenshots include the intermediate large Next Morning suffix; later final screenshots should reflect the final date-note treatment. The browser viewport was reset and regular dark mode restored. No new concept was generated. Final functional/state coverage and 320px acceptance remain with Coordinator and QA.

### Final Date-Note and 320px Check

After root separated the actual window calendar date from the large time heading, Designer rechecked 320 by 800. The hero now reads Monday, Dec 7 as the observing-night label, 12 AM - 5:34 AM as the time, and Tue, Dec 8 · After Midnight in a separate 12px note. All text remained visible. Search, Use My Location, and the wrapped Red Mode control fit the viewport. Document width measured 305px within a 320px viewport, accounting for the scrollbar and showing no whole-page horizontal overflow. The new note and inset focus rules are present in the final stylesheet. Final dark-theme screenshots at 320, 390, and 1440 are retained as app-final-dark-320.jpg, app-final-dark-390.jpg, and app-final-dark-1440.jpg in the local design-review evidence directory. The viewport was reset after capture.
