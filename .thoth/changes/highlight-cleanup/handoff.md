# Compact Shared Target Highlights

## Authorized Scope

Lance requested cleanup of the expanded astronomy highlights shown in his screenshot. Condense the repeated date/window/best-time and weather/Moon prose into scannable rows using the existing Moonlit Horizon presentation. This is a presentation change; retain target selection, source data, all relevant dates, uncertainty and per-night conditions. Incidental draft text visible elsewhere in the screenshot is not an additional request.

## Plan and Acceptance

Designer `/root/designer` owns the shared highlight markup/styles, the relevant Design guide update and browser evidence against current production v51. QA `/root/qa` owns affected component checks and review of common-note deduplication and distinct nightly values. Coordinator integrates, builds, checks the final diff and publishes through the existing authorized workflow.

Reuse the current card, disclosure, links, green forecast indicator and typography. Replace repeated sentence labels with compact headings. State a shared condition once only when it truly applies to every listed night; varying conditions remain associated with their own date. Keep useful meteor/planet details and the previously removed unavailable-message cleanup. Confirm desktop, 390 and 320-pixel layouts, keyboard disclosure and Red Mode, with no horizontal prose overflow or tiny text introduced to force a fit. Record the visible reduction in height against the same-width reference where feasible.

Run affected tests, lint, TypeScript and the production build. Commit/push only reviewed changes, package the matching source and verify the deployed custom domain.

## Implementation and Verification

Shared deep-sky targets now use a Date / Window / Best Near table. Filled and outlined markers distinguish clear and conditional windows through both shape and a visible legend. Common Moon information appears once only when every original dated occurrence contains it; differing information remains with its date. Empty or untimed occurrences remain omitted. At 320 pixels each row places its date and best time on one line, with its viewing window below. Target ranking, other event types, individual nightly highlights and source links are unchanged.

Designer compared live v51 with the final local source at 1440, 390 and 320 pixels, including native disclosure keyboard operation and Red Mode. The M42 block decreased from 587 to 311.5 pixels at 390px (47%) and from 315.5 to 292 pixels on desktop (7%). No page or cell overflow was observed. Coordinator also inspected final 390/320 captures. Physical-device and screen-reader behavior remain untested.

QA passed all 30 affected component tests across three files, including per-date variations and common-note handling. Coordinator passed full-project lint and the production build, including TypeScript: 2,231 Vite modules, JavaScript `index-DgjWJ7JN.js` at 355.50 kB (118.94 kB gzip), CSS `index-hZ9YamC9.css`, and 23 embedded Worker assets. Diff review found no unrelated changes.

## Publication Receipt

Source `f7c15669c53e13f08fceefccadc59cb601c9c7d1` was committed and pushed to origin/main and the existing Sites source repository. Sites accepted the matching archive (SHA-256 `3da8cc58e9a93860681cc409f05e39f506b8bf3dd4886196cffb53ad378e288f`, 8,908,800 bytes). Saved version 52 is `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_531eacb101188191abbca018ae57ac75`; deployment `appgdep_6b14565c0b18819194732001673a816d` succeeded at 2026-12-05T18:22:25.812462+00:00.

Coordinator verified HTTP 200 on the custom domain, app version `2026.12.05.122029`, and matching JavaScript/CSS filenames. The hosted NWS grid supplied 64 cloud and 126 temperature intervals. Designer verified the hosted 390px view with all 14 target-date rows retained, the common Moon note appearing once and no page/cell overflow. Public access and the existing domain are preserved. The unchanged v51 saved version `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_4e864ea06fb8819181bce58742ae0a9d` remains available for rollback; rollback was not exercised.
