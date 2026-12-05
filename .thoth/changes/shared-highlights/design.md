# Shared Highlights Design Review

## Production Reference

I read the Designer charter, DESIGN.md, and the existing highlight component and styles. I inspected https://clearnightsky.ailabs.com/ in the isolated Chromium session `cns-shared-design`, with CLI output rooted in the OS temporary directory. I selected Middleton through the ZIP search and viewed its loaded forecast at 1440 and 390 pixels. Captures `cns-shared-reference-1440.png` and `cns-shared-reference-390.png` remain in the temporary directory.

The current reference repeats the same five descriptions under each night while their local viewing windows change. Best Time is a centered slate card capped at 600px. The forecast uses its established full-width sticky time header, fixed night outlines, pinned date/Moon/summary strip, and sliding hourly content. The new disclosure should reuse these surfaces, silver typography, and existing star bullets.

## Implemented Direction

A collapsed-by-default native details disclosure sits directly below Best Time, aligned to its centered 600px maximum width. Its summary reads Highlights Across All Days, with an item count, decorative star and chevron, a 44px activation area, and visible keyboard focus. Source links stay outside the summary. The forecast remains outside the disclosure.

Inside, each common event has one description and source link, followed by a compact definition list of observing day/date and accurate local viewing windows. Dates and times use two columns above 340px; at narrower widths they stack and wrap without horizontal scrolling. Varying visibility and close-pair separation/time remain attached to their own nights. The first night's window is not presented as universal.

Only highlights present across every forecast night belong here. Date-specific items remain in their existing cards, along with relevant missing-data or coverage notices. Collapsing preserves the events in the disclosure and restores compact cards when all items are shared. The implementation uses Red Mode tokens and announces external source links as opening a new tab.

## Browser Verification

I inspected the local implementation in the same Chromium session at 1440, 390, and 320 pixels, both collapsed and expanded. Document width matched viewport width in all six states; no daily-time cell overflowed. The summary measured 44px high. Enter opened the disclosure and Space closed it, with focus retained on the summary. The expanded Red Mode panel remained readable at 320px.

The final responsive refinement retains two columns at 390px, measured at 92px and 219px. At 320px the list uses one 249px column. I rechecked both final layouts with zero page or daily-cell overflow. The daily values were visibly distinct: December Monocerotids began at 8:59 PM on December 5 and 8:36 PM on December 11 in the inspected Middleton forecast.

I clicked the shared Andromeda title. The matching NASA Messier 31 page opened in a new tab while the forecast remained in its original tab. After collapse, no shared source link remained visible. The first night card measured 160px high. At 320px, the date column's x=13px position and 83px width stayed unchanged while the hourly scroller moved 683px; the fixed border and timeline layout remained intact.

All five items in the current real forecast were shared. Date-specific item retention was reviewed in source and covered by Coordinator/QA integration tests, not exercised as a distinct item in this live date set. Physical iPhone and assistive-technology behavior remain unverified; these were Chromium layout and keyboard checks.

Temporary captures: `cns-shared-local-{1440,390,320}-{closed,open}.png`, `cns-shared-local-320-red.png`, and `cns-shared-local-320-scrolled.png`. Final phone captures after the breakpoint refinement are `cns-shared-final-390-open.png` and `cns-shared-final-320-open.png`. I viewed the relevant screenshots. Coordinator reported 235 passing tests plus lint and build before the final CSS breakpoint refinement and owns the final release checks.

Designer changed only this record and the scoped DESIGN.md guidance. Coordinator owns application implementation and publication.
