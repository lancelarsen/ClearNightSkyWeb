# Shared Sky Highlights

## Request and Scope

Move highlights that appear on every forecast day into a collapsible section beneath Best Time. Keep date-specific items in their forecast cards. Reuse the approved forecast design, safe source links, and existing astronomical calculations. This is a bounded implementation request, not a new native goal.

## Acceptance and Ownership

- Coordinator implements a shared calculation result and groups only identities present on every displayed night, with at least two nights. Missing or unavailable nights must not imply an event is shared. Preserve source data and per-day windows.
- Shared descriptions, source links, and peak information appear once in a collapsed-by-default disclosure below Best Time. Expanding shows accurate dated viewing times without extra next-day weekdays or a night suffix.
- Unique items and coverage/calculation warnings remain in their nightly cards. Empty sections add no unwanted spacing. Existing weather bars, pinned date/Moon/color strips, and horizontal scrolling are preserved.
- Designer `/root/designer` inspected the live desktop/narrow reference and will compare the completed local UI at 1440, 390, and 320 pixels, including expansion, keyboard access, and Red Mode. Designer owns design evidence and the scoped DESIGN.md update.
- QA independently reviews grouping and meaningful integration cases. Coordinator runs affected tests, lint, and the production build, then follows the existing commit/push/publication policy and checks the hosted change.

## Starting Evidence

Clean main at `cca3b06`. Current live Sites version 46 uses application source `b61e38c`. The existing NightHighlights presentation and centered Best Time panel are the production references. Designer recommends a native details/summary disclosure with the same 600-pixel width, slate border, 12-pixel radius, a star/count/chevron summary, and wrapped per-day windows.

## Progress

- Architect `/root/architect` confirmed the lightweight shared-result contract before implementation: intersect every supplied night, preserve complete occurrences, retain nightly warnings, and join by observing date. No astronomy algorithm, provider, storage, or recommendation change was needed.
- Coordinator lifted the stable-input calculation to one hook consumed by App, added pure identity grouping, and reused one highlight-list renderer for the shared disclosure and remaining nightly items. The disclosure starts collapsed and resets when the selected forecast location changes.
- QA `/root/qa` added 13 meaningful grouping/disclosure regressions and found one misleading partial-failure message after valid items moved into the shared section. Explicit shared-item context fixes that wording; the affected regression passes. QA reported no remaining source finding.
- Coordinator's final full run passed all 235 tests across 17 files, ESLint, TypeScript, and the production client/Worker build. After Designer suggested a more compact two-column phone layout, only the CSS breakpoint changed; the production build passed again against that final source.
- Designer `/root/designer` compared the live reference with local 1440/390/320 layouts, open/closed states, keyboard toggling/focus, Red Mode, an actual NASA new-tab link, and pinned date/frame behavior during horizontal scrolling. Final 390px two-column and 320px stacked layouts had zero page/cell overflow. Coordinator also viewed the final 390px expanded and 1440px collapsed captures.
- Gatekeeper `/root/gatekeeper` found no source blocker; Designer's final breakpoint confirmation subsequently satisfied its outstanding local check. The existing v46 rollback identifiers remain in release.md.
- The built Worker smoke check returned HTTP 200 for the page and both assets. Final app version is `2026.12.05.105942`, JavaScript `/assets/index-CR1VN9H8.js`, CSS `/assets/index-BI_gnJT9.css`.

## Delivery

- Application source `4fc6d402f8629b876f87a38c4ac3bba775a121c8` is committed and pushed to origin/main and the existing Sites source repository. The supported helper packaged the verified artifact for that source; archive SHA-256 is `c448bf2d786090735852c59efc5b57cd577e605e36fc745ff2fae2f3d70aa7d6`.
- Saved Sites version 47: `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_4c51e953db2c81919ba9e0a008e388d8`. Deployment `appgdep_6b1443bb0e1c8191bb52d0f92e085eef` reached `succeeded` on December 5, 2026 at 17:02:56 UTC. The public [custom domain](https://clearnightsky.ailabs.com/) is unchanged.
- Hosted Chromium at 1440/390/320 pixels confirmed version `2026.12.05.105942`, initial collapse, placement directly after Best Time, keyboard opening/closing, Red Mode, no repeated shared titles in nightly cards, seven accurate dated rows per shared item, and no page/cell overflow or runtime errors. Date columns remained pinned during horizontal scrolling. An actual NASA source link opened a separate tab and retained the forecast.
- Coordinator inspected the final hosted 390px collapsed capture. Screenshots are local temporary artifacts prefixed `cns-shared-live`; no private browser state is committed.

Delivery is complete. Physical iPhone and assistive-technology behavior have not been exercised; desktop Chromium phone-width checks are the available evidence. This publication receipt is documentation only and needs no new application deployment.
