# Shared Target Presentation Cleanup

## Reference and Scope

I inspected production v51 at https://clearnightsky.ailabs.com/ with the actual Middleton forecast. The repeated Suggested/Potential Window, Best Placed Near and Moon phrases made the shared deep-sky list especially tall on phones. The implementation keeps the approved Moonlit Horizon surface, linked titles, star bullets, disclosure and existing green-dot language. No ranking, target selection or astronomy logic changed.

## Final Presentation

Shared deep-sky targets use a compact Date / Window / Best Near table. Filled dots indicate Clear and outlined dots indicate Clear Sky Unconfirmed, with an explicit visible legend. Conditional values use muted styling; the distinction does not depend on color or hover. Clear-duration text is shortened without changing its value. Full Suggested/Potential labels remain available to assistive technology.

At 320px each date and best time share a line, followed by that date's window and changing reasons. Values wrap without horizontal prose scrolling. Secondary values and the mobile Best Near label remain 12px. Source links, title/fit summaries, cautions and framing instructions remain intact. Meteor, planet-pair and individual nightly timing presentation are unchanged.

A Moon note is shown once only if its exact text occurs in every original night's reasons, and is explicitly scoped to All Listed Windows. Different or absent notes prevent deduplication. Empty inputs and legacy dates without selections or windows do not produce empty rows.

## Verification

I compared real production and local M42 blocks at matching widths. At 390px the block decreased from 587px to 311.5px, about 47%. At desktop 1440px it decreased from 315.5px to 292px, about 7%; the original desktop was already substantially more compact. All seven dates and their separate window/best-time values remain.

I inspected local Chromium captures at 1440, 390 and 320px. No page or table-cell overflow occurred. Space collapsed and Enter reopened the existing disclosure. Red Mode retains the same filled/outlined distinction using its established good-state token. The final mobile Best Near label was verified at 12px with no cell overflow. These checks do not establish physical iPhone or screen-reader behavior.

Temporary evidence: `C:/Users/lance/AppData/Local/Temp/cns-clean-reference.png`, `cns-clean-final-1440.png`, `cns-clean-final-390.png`, `cns-clean-final-320.png` and `cns-clean-red-320.png`. I inspected the relevant captures. QA separately reported 30 affected component tests and scoped ESLint passing. Coordinator owns full integration checks and publication.

## Hosted Receipt

I checked the published site at 390px using real Middleton data in a fresh Chromium session. Settings reported version `2026.12.05.122029`, and the loaded script was `index-DgjWJ7JN.js`. Both compact tables displayed Date / Window / Best Near headers and retained 14 total date rows. The truly common Moon note appeared once with its All Listed Windows qualification. Document width remained 390px and table cells had zero horizontal overflow. The hosted smoke check found no presentation blocker.
