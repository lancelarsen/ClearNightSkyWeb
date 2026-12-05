# Shared Highlights QA

I reviewed the working changes based on `cca3b06` as `/root/qa` on December 5, 2026. I read the QA charter, Testing, the task handoff, and Designer's production-reference record. I used the existing Thoth review procedure. My writes are limited to the two assigned test files and this record.

## Finding and Resolution

I found one misleading warning after grouping. When all valid items moved to the shared section but a nightly calculation warning remained, the nightly component said all highlights were unavailable. The Coordinator added explicit shared-highlight context through App and ForecastTable. The nightly card now retains the partial-failure message when valid shared items exist. I inspected that path and reran the regression, including the existing total-unavailability case. No source finding remains open.

## Checks Run

I added seven domain tests and six component tests. The first run passed all 13. After the warning correction, I ran:

```text
npm test -- src/domain/shared-highlights.test.ts src/components/SharedHighlights.test.tsx src/components/NightHighlights.test.tsx
```

All 17 tests passed across three files under Node 24.22.3. Scoped ESLint passed for both new test files. `git diff --check` passed, with only line-ending normalization notices. Coordinator owns the final full suite, type checking, lint, production build, and release evidence.

The domain cases distinguish a true seven-night intersection from six matching nights. They require at least two nights, keep empty and missing-item nights in the intersection, and reject sharing through no-darkness or unavailable nights even when those records retain items. Matching uses kind and identity, so equal display names do not group different objects. Frozen-input checks verify that grouping preserves original data, each night's windows and visibility, residual unique items, warnings, coverage, and dates.

The component cases exercise native disclosure opening and closing, initial collapsed state, and absence of an empty panel. They verify one shared description, source link, peak, and equipment note, while distinct local windows remain under each observing date. Meteor low-radiant and unavailable states stay date-specific. Planet-pair separation and closest sampled time remain tied to the correct window. A daylight-saving fixture checks observing-zone formatting without adding a next-day label. Source links retain HTTPS, a new-tab target, `noreferrer`, and contextual accessible names; decorative icons are hidden from assistive technology.

## Source Review

App computes the highlights once through the lifted hook, renders the shared disclosure immediately after Best Time, and passes residual results into the forecast table by observing date. The existing stable sky key remains independent of weather-only updates and the minute clock. Search/reset behavior removes the shared panel when no forecast exists. The new App regression covers shared-versus-unique placement and clearing; Coordinator owns its final execution evidence.

The grouping layer changes presentation only. Astronomy calculation, catalog data, weather providers, recommendation ranking, and source filtering remain unchanged. The shared list preserves the full per-night item instead of copying the first night's geometry to later dates. Source links are rendered as ordinary React links, with the established domain validation boundary and no raw HTML.

## Acceptance Status

| Criterion | Assessment |
| --- | --- |
| Only identities present on every displayed night become shared | Satisfied by source and seven domain tests |
| Missing, empty, or unavailable nights cannot imply sharing | Satisfied by explicit negative fixtures |
| Unique items and warning/coverage state remain nightly | Satisfied by grouping checks and the corrected partial-warning regression |
| Collapsed disclosure repeats common content once and preserves dated facts | Satisfied by six component tests |
| No new source or link trust boundary | Satisfied by source review; HTTPS/new-tab attributes remain tested |
| Desktop/narrow layout, keyboard use, Red Mode, pinned frames, and horizontal scrolling | Satisfied by Designer's separate Chromium checks at 1440, 390, and 320 pixels, attributed below |
| Complete existing regressions and production build | Pending Coordinator's final run at initial report write |

I did not operate a browser, change application code, commit, or publish in this assignment. Physical iPhone and telescope behavior remain outside this check.

Designer `/root/designer` reported that collapsed and expanded views fit all three viewports, daily cells did not overflow, and the summary remained 44 pixels high. Enter opened and Space closed the disclosure while focus stayed on the summary. The 320-pixel Red Mode view was readable. An Andromeda title link opened the correct NASA M31 page in a new tab and retained the forecast. Closing hid all shared links. At 320 pixels, the date column stayed fixed while the hourly content moved 683 pixels horizontally. Designer retained captures in the OS temporary directory. All five items in the live fixture were common, so unique-item retention is covered by source and deterministic integration tests rather than that browser fixture.

## Reviewed Working Source

| File | SHA-256 |
| --- | --- |
| `src/domain/shared-highlights.ts` | `7214B757C635AD974842D758BF6EE7BB4E71B8631C1270935E55EE6897EB2A30` |
| `src/hooks/useNightHighlights.ts` | `935323A27C120CEABDA7037D2B12C3A9282B19838DCB617116462345D2C61D72` |
| `src/components/SharedHighlights.tsx` | `72E4B83F6D6DDDDDCFB0471FDB291AE987728B2F225FEFAAFB9B3F41F6165524` |
| `src/components/HighlightList.tsx` | `F2E8CD94919913E3073CBC02E6BF383E9E3876EB6EE23C6C5B131FF0C266536D` |
| `src/App.tsx` | `8F2870F7B4D2D4D42B5AB94A229F06B70871DCCA2897989EA3A92B6B3A2C3389` |
| `src/components/ForecastTable.tsx` | `2E8C429520EA6196475EFCFB11A7AD6EDDD4E1748E608676D4E00FB7713B77D0` |
| `src/components/NightHighlights.tsx` | `5D630C23201979C24F41B59BB65D14E11ABEE9C8F8C26EA005A7FA8CB335E898` |
| `src/components/SharedHighlights.css` | `D5C8952546DE9313EE3C2BAE6A87FAFD20F01C63DFA58EF5BDFBC8CB8D03A865` |
