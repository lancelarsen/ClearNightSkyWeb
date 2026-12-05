# Vespera II Suitability Design Review

## Production Reference

I read the Designer charter and reviewed the established DESIGN.md guidance and current HighlightList, SharedHighlights, NightHighlights and Settings patterns. In the isolated Chromium session `cns-vespera-design`, I loaded the production Middleton forecast at https://clearnightsky.ailabs.com/ and inspected desktop 1440px and phone 390px layouts. Temporary captures are `C:/Users/lance/AppData/Local/Temp/cns-vespera-reference-1440.png` and `cns-vespera-reference-390.png`.

Production v49 uses source-linked titles, compact inline introductions, small secondary notes and plain local viewing windows. Shared items appear once beneath Best Time with per-date definition-list rows. Night-specific items sit beneath the Moon bar in the stationary right-hand section. This remains the approved pattern.

## Implementation Guidance

Place one static fit and image-scale assessment directly after the deep-sky introduction, using existing secondary-note typography. Follow it with the selected local window and a brief reason for that night. Text separators and natural wrapping fit the established language; new badges or colored chips are unnecessary.

For shared targets, static framing information appears once. Each date's own timing and weather/Moon reasons belong inside that date's definition-list value. Never copy first-night reasons into the shared introduction. Label a selected subwindow clearly so it cannot be mistaken for the full geometric Above 30° interval. Avoid redundant generic candidate descriptions when the specific suitability assessment already conveys the useful information.

## Implemented Review

I inspected the updated local app at http://127.0.0.1:5174 at 1440, 390 and 320px. The real Middleton result shared NGC1560 and NGC2146 across all seven dates. Each target has one Native Frame Candidate assessment and estimated pixel size, while each date keeps its own Potential or Suggested Window, Best Placed Near time and clear/Moon reasons. Northern Taurids remained in individual night cards. No page, highlight-copy or daily-value overflow was measured at any tested width.

I recommended formatting long minute counts as hours and minutes and observed the updated copy, including 11h 29m Continuous Clear Sky. The explanations are short fragments separated by middle dots; removing the generic candidate paragraph avoids redundant prose. The expanded shared list is tall but its date/time/reason grouping remains scannable. Its existing collapsed default preserves the compact forecast. Settings' expanded Vespera II methodology wraps within the existing scrollable card at 320px with no overflow.

## Browser Fixture Coverage

To cover missing real examples, I intercepted the catalogue response only in the browser, retained two existing targets and their coordinates, added long descriptive names, and supplied mosaic dimensions for one and missing size/brightness for the other. The rendered Mosaic Framing Needed, Low Surface Brightness, Size Unknown and Visual Brightness Unknown text remained readable at 320px without overlap or overflow. Each date retained its own reasons. These are synthetic layout fixtures, not real catalogue facts. The route was removed and the real page reloaded afterward.

Temporary evidence under `C:/Users/lance/AppData/Local/Temp` includes `cns-vespera-local-{1440,390,320}.png`, `cns-vespera-shared-320.png`, `cns-vespera-settings-320.png`, `cns-vespera-fixture-320.png` and `cns-vespera-unknown-320.png`. I inspected the relevant screenshots. No visual blockers remain. Chromium checks do not establish physical iPhone or assistive-technology behavior. Designer changed this record only; Coordinator owns source changes, automated checks and publication.

## Final Calibration Refresh

After the domain ranking calibration, I loaded fresh real local data at 1440 and 390px. The shared deep-sky picks became Great Orion Nebula (M42) and IC1805, with native-frame assessments of about 2,259 and 1,506 pixels across. M42's December 7 suggested window was 9:50 PM to 3:02 AM with 5h 11m continuous clear sky; IC1805's was 6:05 PM to 4:31 AM with 10h 26m. Each date retained its own best-placed time and weather/Moon explanation. Both viewport widths had zero page, highlight-copy or daily-value overflow. I inspected `cns-vespera-calibrated-390.png`; the longer Orion title and new reasons wrap cleanly. Earlier NGC examples above record the pre-calibration review, not the final picks.

## Hosted Release Receipt

I checked the published site in a fresh `cns-vespera-hosted` Chromium session with real responses and no fixtures. Settings reported version `2026.12.05.115705`. The Middleton forecast populated shared M42 and IC1805 assessments with 2,259 and 1,506 estimated pixels across. Individual dates retained Suggested/Potential labels and clear/Moon reasons. The newer weather issue changed December 7 to a 9:50 PM to midnight suggested M42 window and an 8 PM to midnight IC1805 window, demonstrating that the displayed reasons follow the current forecast rather than the earlier local snapshot.

At 1440 and 390px, document width matched the viewport and no highlight or daily-value overflow occurred. Settings included the native/mosaic framing criteria, image-footprint and brightness priority, unknown-data qualifications and clear-window cautions. No console errors or page errors were observed during the exercised search, expanded highlights and Settings flow. No hosted presentation blocker remains.
