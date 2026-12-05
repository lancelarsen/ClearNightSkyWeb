# Visibility Copy Cleanup

## Scope

The user requested removal of the repeated "Local visibility is unavailable." message. Coordinator changed only the highlight presentation: unavailable timing paragraphs and empty shared date rows are omitted, including the unused Radiant Window label when no dated timing remains. Titles, activity, published peaks, source links, valid windows and the low-radiant warning remain.

## Verification

I reviewed HighlightList and both unique/shared consumers under the QA charter. I updated the existing shared meteor assertion to require the unavailable date row and message to be absent while retaining the valid window and low-radiant warning. All **29 affected component tests across three files** passed, as did scoped ESLint. Coordinator separately reported a passing production build and lint.

I used an isolated Playwright CLI Chromium session to compare production v50 at https://clearnightsky.ailabs.com/ with the local app at http://127.0.0.1:5174/. At 1440 by 1000 and 390 by 844, I inspected actual Middleton forecasts and the expanded shared list. Production displayed the repeated unavailable message five times; local displayed it zero times. Local had zero empty shared date values, zero overflowing highlight text blocks and no page-width overflow. Geminids retained its title, activity, published peak and source without an orphan Radiant Window heading. Deep-sky date windows remained visible. The browser reported no errors or warnings, and I closed the test session.

I viewed the screenshots saved in `C:/Users/lance/AppData/Local/Temp/`: `cns-visibility-reference-{1440,390}.png`, `cns-visibility-local-{1440,390}.png` and `cns-visibility-local-{1440,390}-open.png`. Forecast values differed between the independently refreshed local and hosted data; this check assessed the scoped copy and layout change. No source or visual blocker remains. Publication and physical-device checks were not performed by QA.
