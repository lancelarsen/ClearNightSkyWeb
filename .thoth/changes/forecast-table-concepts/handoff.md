# Forecast Table Concepts

## Requested Outcome

On December 2, 2026, Lance requested eight UI concepts for the new ClearNightSky website. Combine the older desktop app's full-table structure, the older website's colored cloud-percentage boxes, and the new website's weather information. This request authorizes concept exploration, not production implementation.

Each observing night begins with its Moon phase and day/date. Its cloud-percentage row sits above a temperature bar and a wind bar. Adjacent matching values can merge independently in all three tracks. Omit weather, temperature, and wind icons. Retain the Moon image. Mobile may scroll horizontally.

## Established Constraints

- Preserve the surrounding Moonlit Horizon navy, slate, and silver visual language. The table styling is open for selection.
- Show astronomical night, bounded by astronomical dusk and dawn, rather than sunset and sunrise. The Sun's geometric center is 18 degrees below the horizon at these boundaries. [NWS Twilight Definitions](https://www.weather.gov/fsd/twilight) supports the terminology.
- Current src/domain/astronomy.ts already computes solar crossings at -18 degrees. Night.darkIntervals and row.isDark are available in the domain model; current expanded rows already filter by isDark.
- Keep clock times aligned across nights. Individual dark boundaries may differ; clip each night's available cells to its own interval. Show exact boundary times without inventing whole hours of darkness.
- Proposed merging rule: join contiguous equal displayed values for each metric, preserve their combined time span, and never merge across missing data or outside darkness. Crossing midnight alone does not break an otherwise contiguous segment.
- Proposed mobile behavior: sticky Moon/day/date column, horizontally scrollable forecast tracks, and a clear scroll affordance. Distinguish cloud amount from a guarantee of telescope quality.
- Sample dates, phases, weather, and times in generated images are illustrative.

## Responsibilities and Evidence

Coordinator inspected current design guidance, astronomy/domain contracts, current hourly rendering, and the clean Git working tree. The separately delegated /root/designer owns eight numbered and named concept images under docs/design/forecast-table-concepts, reference inspection, image inspection, and a recommendation. No app-source changes are assigned.

Acceptance requires eight separate inspectable images, each with a desktop table and mobile treatment, consistent representative content, Moon/day/date at the front, colored cloud percentages, merged temperature/wind spans, no other forecast icons, and astronomical-night boundaries. Each image must be inspected for material omissions. Generated concepts are not working UI or proof of responsive/accessibility acceptance.

## Completed Concept Evidence

Designer generated eight separate desktop/mobile images plus two targeted corrections with the built-in image tool, inspected all final images, and saved them in [the concept gallery](../../../docs/design/forecast-table-concepts/index.html). [Prompts and review notes](../../../docs/design/forecast-table-concepts/README.md) record provenance and limitations. Coordinator also viewed all eight final alternatives and inspected both live reference websites. The gallery returned HTTP 200 and was opened and visually checked in the in-app browser at http://127.0.0.1:5174/docs/design/forecast-table-concepts/index.html.

The gallery provides eight numbered cards with full-size image links. Designer recommends 3, Quiet Outlines, or 8, Silver Horizon, with 7's darkness rails as an optional combination. No selection is recorded. Four sample nights keep each image legible; the intended implemented table still covers seven nights. Generated headers and brand marks are incidental rather than proposed replacements for approved production artwork.

No production source changed. Application tests and deployment are not applicable to these image and documentation artifacts. Git diff whitespace checks passed; local gallery image links and source records were inspected.

## Next Step

Lance selected concept 4, Night Cards, for a revised preview. Match the day/date and hourly header outline to the rounded night cards. Cloud, temperature, and wind tracks must have curved outer ends only, with square flush internal segment joins. Remove the Seven-Night Forecast heading. He then chose concept 5's compact top: brand, location, and recommendation in one desktop strip, stacked on mobile. Combine these choices in the revised preview. Designer is assigned the image and inspection; Coordinator records the direction in DESIGN.md. Production implementation, tests, and deployment remain outside this concept request.

Designer generated the combined refinement through image edits. Both Designer and Coordinator inspected the final desktop/mobile composite: compact concept 5 top, no forecast heading, matching outlined header and night cards, and separate continuous cloud/temperature/wind bars with curved outer ends and square internal joins. The preview is saved as docs/design/forecast-table-concepts/04-night-cards-refined.png, with refinement-notes.md recording the prompt and limits. The generated observatory glyph remains illustrative; production artwork decisions are recorded separately in DESIGN.md. Present the refinement for feedback; no app implementation was performed.

Lance then preferred the original concept's subtle outlines. Designer generated and inspected 04-night-cards-subtle-outlines.png, softening the outer panel, time header, and night card borders to thin muted slate-gray. Coordinator inspected the final image and confirmed the previous layout and end-only bar curves remain. This is the latest preview; subtle-outlines-notes.md preserves the prompt and source. Production source remains unchanged.

Lance subsequently approved adding Precip and Moon lanes. The latest preview is 04-night-cards-precip-moon.png. Designer and Coordinator inspected all five tracks on desktop/mobile: Cloud, Temp, Wind, merged precipitation probability, and a dark/silver Moon horizon timeline with rise labels. The sample nights show moonrise within darkness; no moonset is invented within those windows. Precise time-to-pixel alignment and Moon phases remain illustrative. precip-moon-notes.md records prompts and review. Actual precipitation/provider and Moon-event presentation implementation remains pending, with no production source changes in this design turn.


## Authorized Implementation, December 3

Lance approved implementing the latest five-track composite in the new website. The active work replaces the large forecast hero and disclosure rows with the compact Observatory header and always-visible Night Cards, preserving the existing brand, location controls, recommendation rules, error/loading states, red mode, and seven-night horizon.

Coordinator inspected the live custom domain at desktop and 390px before editing. Relevant delegated identities are /root/designer (ForecastTable component/CSS), /root/architect (precipitation and independent Moon horizon contracts plus tests), and /root/qa (component regression and acceptance tests). Coordinator owns App/header integration and publication. Source ownership is disjoint; shared contract names are coordinated directly. The host delegation is observed, not inferred from role labels.

Acceptance: seven cards and five aligned tracks; independent merging of equal displayed values without bridging missing data; exact astronomical darkness clipping; real in-window Moon events independent of weather coverage; no forecast weather icons; subtle outlined cards and header; sticky leading day/phase with accessible mobile horizontal scrolling. Preserve no-good, partial, stale, retry, location and favorites behavior. Run lint, type checking, meaningful tests, production build, and real desktop/390/320 browser checks against the selected composite. Publish only after resolving required findings. This section records planned checks, not results.


## Implementation Acceptance

The five-track table and compact header are implemented. Architect added NWS precipitation probability, a Moon horizon timeline independent of weather coverage, and full astronomical boundaries distinct from remaining forecast hours. The existing recommendation ranking is unchanged. Designer implemented the new table/CSS, including merged values, pinned labels, DST row clocks, exact endpoint labels, subtle outlines, and red-mode styling. QA retained existing interaction tests and added table regressions; its final focused 39-test run passed.

Coordinator performed actual browser checks against the selected composite and prior live production page at 1440x1000, 390x844, and 320x844. Narrow document/client widths matched at 375 and 305 CSS pixels (scrollbar excluded). Horizontal scrolling reached 660px while date/metric left edges remained at 12/130px. Normal/red layouts and no-good/alternative fixture text fit; the temporary fixture was removed by reload. Live NWS Cloud/Temp/Wind/Precip values and calculated Moon events rendered. Source changes corrected the mobile red-mode icon, dropdown stacking, dark-label ambiguity, and endpoint collision found during review.

The final lint, type check, and all 184 tests across twelve files passed under Node 24.22.3. Gatekeeper /root/gatekeeper reviewed the actual diff and release policy with no blocking runtime/deployment findings; package, dependency lock, server routes, and Site identity are unchanged. Final build and publication receipts follow. No physical phone testing is claimed. This implementation supersedes earlier preview-only next steps above.

The final production build passed and embedded 22 assets in the Sites Worker. Source is ready for the authorized commit, push, and publication; hosted delivery is not yet claimed.


## Publication Receipt

Application commit 1897f7e0bc23c27c003a2ec13888aceb1ac755d9 was pushed to origin/main and synchronized through the Sites source helper. The archive was packaged outside the checkout at C:/Users/lance/AppData/Local/Temp/clearnightsky-five-track-release.zip; an initial checkout-local archive path was rejected before packaging and corrected. Saved version 14 is appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_2b512e47dbec8191a08b86cc93af2d5d. Deployment appgdep_6b110a3109588191967d8fa3dc8db8f4 succeeded at https://clearnightsky.lancel2.chatgpt.site, preserving public access and https://clearnightsky.ailabs.com.

Coordinator reloaded the custom domain and observed the new compact header, seven night cards, all 35 tracks, live Middleton NWS precipitation, and calculated Moon events. The 390px live viewport had matching 375px document/client widths; the explicit browser override was cleared afterward. Refresh produced no browser console errors. The live tab was retained as the deliverable. This confirms publication and a hosted smoke check, not continuous provider availability or physical-phone testing. No application work remains for this request.
