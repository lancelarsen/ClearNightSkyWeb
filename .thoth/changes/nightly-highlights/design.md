# Nightly Highlights Design Review

## Reference and Evidence

I read the Designer charter, DESIGN.md, and the current ForecastTable component and stylesheet. I inspected the live page at https://clearnightsky.ailabs.com/ in the isolated real Chromium session `cns-events-design`, using Playwright CLI. I selected Middleton, Wisconsin through the existing ZIP search and observed its loaded forecast at 1440 by 1000 and 390 by 844 pixels. On the phone viewport I also scrolled down and moved the shared hourly scroller 420 pixels sideways.

Observed production behavior: the star landscape fills the page, the centered recommendation card precedes the sticky time header, and every night has a fixed visible-width slate outline. The date, Moon phase, illumination, and colored summary strip stay pinned. Metric icons and hour values slide together. The five bars touch with no vertical gaps. The body text is restrained silver; bright cloud colors are limited to weather data. Horizontal scrolling cropped the hourly text as expected while the date column and visible card borders stayed fixed.

Local inspection captures are in the OS temporary directory: `cns-events-design-desktop.png`, `cns-events-design-phone.png`, and `cns-events-design-phone-scrolled.png`. These are review evidence rather than durable product assets. This was a live production inspection, not a local implementation preview or physical iPhone check.

## Implemented Layout

A second grid row inside each existing night article sits directly below the five-bar stack. The prose occupies the visible right-hand section, beginning after the pinned date column, and stays fixed while the timeline scrolls horizontally. This implements the clarified placement within the bar section and supersedes the initial full-card-width proposal. The date, Moon, and summary strip remain in the first row rather than stretching through the prose.

The stationary slate background and border surround both rows. First-row dimensions, 26px bars, 14px lane inset, hourly alignment, and 10px gaps between cards remain unchanged. Card height grows naturally with its list. The existing outline radius and a subtle `--border-soft` divider integrate the highlights without another nested card.

The semantic list uses small decorative star SVGs in `--accent`, an accessible per-night region label, 13px body text, 1.5 line height, semibold titles, 10px between entries, and 10px above the list. Desktop text measure is capped at 80ch. The single-column list wraps completely at narrow widths without ellipses.

Each title is its primary external source link, with a subtle underline and visible keyboard focus outline. Its accessible name identifies the event and source and announces a new tab. Links use `target="_blank"` and `rel="noreferrer"`. Secondary source links appear only when supplied. Stars are hidden from assistive technology. Removing separate primary-source rows keeps the lists compact while retaining attribution in the link names and Settings.

Keep factual qualifiers near the event: predicted peak versus guaranteed visibility, direction or elevation when supplied, and whether a telescope or unaided eye is appropriate. The presentation must not suggest clouds determine whether an astronomical event occurs. Event selection, reliable sources, and night/date association remain domain responsibilities.

## Data States

Only supplied highlights appear. A ready result with no items or warnings adds no filler; no astronomical darkness also omits the list. Failed or partially failed calculations produce a concise unavailable message without raw technical warnings. A meteor coverage gap appears once, on the first affected visible night, including a week crossing the catalogue boundary. No per-night fetch spinner is needed because the catalogue and calculations are local.

Keep highlights available when weather is missing if their astronomy data is valid. Preserve existing gray weather gaps and all existing Moon and clock behavior. Do not silently truncate a longer valid list; keep copy concise and let the card grow unless a separate expansion behavior is explicitly chosen.

## Implementation Notes

The article remains a grid inside one shared horizontal scroller. Its foreground frame and background span both explicit rows. The highlights wrapper uses `position: sticky`, a left offset of the date-column width plus 1px, and a width of `100cqi` minus the date column and 16px. It sits above the background and below the pointer-events-none outline. It is outside `.forecast-lanes`, so its prose does not inherit the oversized timeline width.

Sky calculations are memoized by coordinates, timezone, night dates, darkness status, and full astronomical-dark intervals. A minute tick or weather-only update does not recompute them. Published peak instants and uncertainty ranges retain their precision; date-only peaks remain explicitly UTC dates. Close-pair separation is tied to its closest sampled time. Meteor rows explicitly say Active and recommend unaided-eye viewing; deep-sky rows give Vespera II windows and framing notes.

## Acceptance Checks

- Compare the local result with this live reference at 1440, 390, and 320 pixels in regular and Red Mode.
- At left, middle, and far-right horizontal scroll, verify the entire list remains visible and unchanged while hours and icons move.
- Confirm the stationary outline wraps both rows, no lane paints over its corners, and the pinned summary strip stops with the weather area.
- Verify the sticky time header still releases at the forecast bottom after variable-height lists are added.
- Exercise one item, several items, long event/source names, no highlights, missing weather, and the DST local-axis row.
- Use keyboard navigation to reach each source link without horizontal jumps or clipping; ensure stars are not announced as content.
- Report physical iPhone testing separately. Browser emulation does not establish Safari rendering on a device.

## Completed Verification

I compared the integrated local page with the live production reference in real Chromium at 1440, 390, and 320 pixels. I inspected both horizontal scroll extremes at each width and the middle position on phones. The 390px list stayed at x=96 with width 267px; at 320px it stayed at x=96 with width 197px. At 320px, the page width was 320px, no highlight text block overflowed, and the list remained stationary at the maximum 682px scroll. The date, strip, row outline, and bar geometry remained intact. Five items per night made cards taller, as expected.

I inspected Red Mode at 320px. Keyboard Tab moved between title links without altering the 420px horizontal scroll position. Clicking the Andromeda title opened the matching NASA Messier 31 page in a new tab while retaining the original forecast tab. The sticky time header remained visible during vertical scrolling. Its release beyond the forecast bottom was not independently observed because the short footer did not allow that position to reach the viewport top.

Final Chromium captures in the OS temporary directory are `cns-events-final-{1440,390,320}-{left,right}.png` and `cns-events-final-320-red.png`. I viewed these captures. Type checking, targeted ESLint, and 20 component/table tests passed, including coverage-boundary, stable-cache, unavailable-state, and peak-precision regressions. QA separately reported 38 passing combined catalogue, domain, and component tests.

Coordinator reported successful WebKit checks at 1440, 390, and 320 pixels: the date, frame, and list remained fixed while tracks moved 613px or 683px, with no overflow or errors. Coordinator also verified Settings, Red Mode, and focus behavior. These are Coordinator's checks, not my own browser observations. Physical iPhone behavior remains unverified.
