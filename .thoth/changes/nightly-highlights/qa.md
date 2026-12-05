# Nightly Highlights QA

I reviewed the working tree based on `ca1a579d7c1e22aac507475d6a2c41d49d3b251b` on December 5, 2026 as `/root/qa`. I read the QA charter, Testing, Development, and this task's handoff, research, architecture, and design records. My write scope was the catalog regression test and this report; I did not edit application code or publish the feature.

## Findings

I found three integration issues and returned them to the Coordinator and Designer. All three are resolved in the reviewed source and covered by the focused component run:

- Highlight memoization depended on new `Night[]` objects and would repeat the calculation on the minute clock. The key now uses coordinates, time zone, observing dates, darkness state, and full darkness bounds. The regression checks that weather-only replacements reuse results and a changed latitude recalculates them.
- A coverage note restricted to the first card concealed expiry later in a seven-night forecast. The component now selects the first visible night with incomplete or unavailable coverage, skipping no-darkness cards.
- Timed meteor peak ranges lost their hours and became repeated UTC dates. Timed ranges now retain both local endpoints; day-only predictions remain explicitly UTC dates.

I found no remaining source blocker in the reviewed files. Browser and release evidence remain separate requirements.

## Independent Data Checks

I opened the [IMO 2026 calendar](https://www.imo.net/files/meteor-shower/cal2026.pdf) and [IMO 2027 calendar](https://www.imo.net/files/meteor-shower/cal2027.pdf). The catalog tests preserve their distinct Quadrantid and Geminid nominal predictions, two-hour Perseid ranges, and day-level Orionid dates. They also check the inclusive final activity day and retain late-2027 Quadrantid activity without inventing a 2028 peak. These are predictions and seasonal activity estimates, not guaranteed observations or meteor counts.

I independently queried the [NASA HEASARC TAP service](https://heasarc.gsfc.nasa.gov/docs/archive/vo/instructions.html) for M31, M42, M45, and M57 using `SELECT name,ra,dec,dimension FROM messier WHERE name IN ('M 31','M 42','M 45','M 57')`. I decoded the successful VOTable response and used its degree coordinates and arcminute dimensions as regression landmarks. The tests catch a degrees-versus-hours error and retain mosaic notes for the two large fields. The [catalog documentation](https://heasarc.gsfc.nasa.gov/W3Browse/all/messier.html) documents the units. My earlier CSV attempt was unavailable; the VOTable query succeeded.

The Architect's independent JPL Moon/Jupiter sample is present in the domain test and passed in my run. I did not repeat that remote ephemeris request. Its tolerance verifies one local sample, not an exact conjunction time or all sky positions. The fixed-target precession comparison uses a second path within Astronomy Engine and is correctly described as regression evidence rather than an independent ephemeris.

## Checks Run

I used Node 24.22.3 from the documented runtime directory. All commands ran from the web checkout.

| Check | Observed Result |
| --- | --- |
| `npm test -- src/data/sky-catalog.test.ts src/domain/night-highlights.test.ts src/components/NightHighlights.test.tsx src/components/ForecastTable.test.tsx` | 38 tests passed across four files; no skipped or empty suite |
| `npm run typecheck` | Passed |
| Scoped ESLint for the new catalog test, domain module, NightHighlights, and ForecastTable | Passed |
| `git diff --check` | Passed; only line-ending normalization notices |

I added seven catalog tests. In addition to the published landmarks, they exercise actual Boston nights across both coverage boundaries, expired meteor data with still-available deep-sky targets, active Geminids whose maximum is outside darkness, and a January UTC peak attributed to the previous local observing date.

## Acceptance Assessment

| Criterion | Status and Evidence |
| --- | --- |
| Full-night, local-date, DST, and cloud independence | Satisfied by source and tests. Highlights use full astronomical intervals; weather and remaining-night recommendations are not inputs. Existing tests check split darkness, DST dates, and nonmutation. |
| Annual meteor activity, precision, and expiry | Satisfied by source and tests. Activity is intersected with coverage; no later-year peak is synthesized. Radiant failure or insufficient elevation cannot become a usable window. |
| Real locally visible close pairs | Satisfied by source and tests within documented sampling limits. Both bodies meet the 10-degree threshold and separation is at most 5 degrees during darkness. The JPL sample passes. |
| Vespera planning suggestions | Satisfied for sourced planning information. Fixed coordinates are precessed, windows require 30 minutes above 30 degrees, and large/small target framing notes are retained. Hardware suitability and imaging quality are not tested. |
| Safe source links and honest unknown states | Satisfied by source and component tests. Catalog links use reviewed HTTPS hosts; domain filtering rejects credentials and executable schemes. Links open a new tab with `noreferrer`; unknown visibility and coverage have explicit copy. |
| Compact layout, pinned frames, scrolling, Red Mode, and keyboard links | Satisfied by Designer's separate real Chromium checks at 1440, 390, and 320 pixels, including both horizontal extremes and 320-pixel Red Mode. I did not operate a browser in this assignment. The sticky header's release at the forecast bottom was not independently observed. |
| Existing weather, ranking, Settings, and install regressions | Focused forecast tests passed. Coordinator owns the final complete suite and build; I have not substituted the focused run for them. |
| Retained research and final release identity | Research, architecture, and design records are present and reviewed. Commit, deployment receipt, and hosted smoke check remain Coordinator work. |

The rounded near-peak meteor radiants use an adopted J2000 approximation; seasonal drift is not modeled. Local windows remain approximate. Sampling can miss very brief threshold events, and clouds, lunar glare, obstructions, and light pollution can prevent observation. Source review and browser emulation do not establish physical iPhone or telescope behavior.

Designer `/root/designer` reported final local Chromium checks against the inspected live production reference. The highlight list retained its position after 420 pixels and the maximum 682 pixels of horizontal scroll. Document width matched the 390- and 320-pixel viewports, with no overflowing text blocks. Keyboard Tab moved between contextual title links without changing scroll position. Clicking Andromeda opened the correct NASA M31 page in a new tab while retaining the forecast tab. Designer viewed the final desktop, phone, and Red Mode captures in the OS temporary directory. The sticky header stayed at 2 pixels during vertical scrolling; the short footer prevented testing its final release position. Physical iPhone behavior was not tested.

## Reviewed Source Identity

These SHA-256 values identify the uncommitted implementation reviewed with the focused checks:

| File | SHA-256 |
| --- | --- |
| `src/domain/night-highlights.ts` | `E1C2776AAB6F2B2286C196ED0343BEC0C0384A68DA489E0441E7266EAD6E844F` |
| `src/data/sky-catalog.ts` | `DB9BED848FA7063A66F7FEAF7443E2984C5A546E4C83A027027517D9211B4C8E` |
| `src/data/meteor-showers.ts` | `FE4FD8CB81B171588DB7321A3218F3E2BB0B5471E1279714D4DAF0ABEF45D9D8` |
| `src/components/ForecastTable.tsx` | `26FAF11FA8EA346ACFB78483AD46C3004135FC5BF914AD00FB1CB0D6F548655A` |
| `src/components/NightHighlights.tsx` | `8EEA37373E06A8F6895E3CAB6E037E9B6450E7F70DD0595D9D6A682AC156814C` |
| `src/components/Settings.tsx` | `B9A6CB655DA482609FF3E67D8E33850642CAAF897E3603A4583845563F7BD376` |
| `src/components/ForecastTable.css` | `5AD7B4471BA37979B90F1A4249E005D2C81F5EA01640B0D7362F2759C768F827` |
| `src/components/NightHighlights.css` | `04EB9626E8B976F12B9587BFBB687C1A2592C0B72DEA2398364650F5AB441211` |
