# Settings Time Zone Cleanup

## Scope

The user requested removal of the visible Time Zone card. Coordinator removed that card, its Clock3 icon import and the unused zone-display helper. I reviewed the diff based on `7dd0e28`: observing-location time-zone selection still drives forecast/source timestamps and seasonal date logic. Other Settings cards and actions are unchanged.

## Verification

I updated the existing Settings assertion to require the card and its labels to be absent, while preserving ISO timestamps and checking the expected observing-zone 12:00 PM / 11:00 AM CST display. With Coordinator's explicit scope extension, I also corrected the prior compact-table integration assertion from seven obsolete definition terms to all seven exact dated row headers and original viewing windows.

All **30 App tests** and scoped ESLint passed under Node 24.22.3. Coordinator separately reported the final full suite passing **280 tests across 22 files**, plus production build, TypeScript and full lint.

I compared production v52 Settings at https://clearnightsky.ailabs.com/ with the local app at http://127.0.0.1:5174/ in an isolated Chromium session at 1440 by 1000 and 390 by 844. I inspected both sets of screenshots: the Time Zone card is absent locally, the remaining cards close the gap, and the phone dialog has no horizontal/card overflow. Escape closes Settings and returns focus to its button. There were no browser console errors or warnings; I closed the session.

Screenshots are in `C:/Users/lance/AppData/Local/Temp/cns-settings-zone-{reference,local}-{1440,390}.png`. Browser checks used the no-location state; observing-zone timestamp preservation was verified by the App fixture and source review. No remaining source or visual blocker was found. Publication and physical-device testing were not performed by QA.
