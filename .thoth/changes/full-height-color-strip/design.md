# Full-Height Night Color Strip

I inspected the current production forecast at https://clearnightsky.ailabs.com/ before changing the existing card. Its strip stopped beneath the weather lanes, leaving the evening-event section without the color marker.

The same accessible strip now lives in a separate full-height sticky rail spanning both card rows. The date and Moon heading remains in the weather row. Width stays 15px, cloud tones and Red Mode remain unchanged, and the child retains pointer events for its existing title tooltip. The rail itself does not intercept interactions.

I checked local Chromium at 1440, 390 and 320px with real Northern Taurids text in five cards and two cards without event text. The local NWS grid request initially failed; browser-only routing forwarded NWS requests to the functioning published endpoint without changing their response data. Catalogue and UI remained local. This workaround is a provider limitation, not a source change or synthetic geometry fixture.

Every strip began 1px below the card top and ended 1px above its bottom, matching the card interior. Event-card strip heights were 202.5px at desktop and 241.5px on phones; empty-event cards stayed 158px. Strip width remained 15px. At 390px and 320px its x=81px position stayed fixed while tracks scrolled 613px and 683px respectively. Desktop fit without horizontal scrolling. The event container starts exactly at the strip's right edge and its own padding keeps text clear of the strip. Red Mode and rounded card borders remained intact.

I inspected temporary captures `cns-strip-reference.png`, `cns-strip-local-1440.png`, `cns-strip-local-390.png`, `cns-strip-local-320.png` and `cns-strip-red-320.png` under `C:/Users/lance/AppData/Local/Temp`. Coordinator separately reported 22 affected tests, lint and production build passing. No visual blockers remain. Physical iPhone behavior was not tested.

## Hosted Receipt

I checked the published site at 390px in a fresh Chromium session with no routes or fixtures. Settings reported version `2026.12.05.144907`. The first card's highlights section contained the real meteor-coverage notice during this check. Its 15px strip reached within 1px of both card edges and stayed at x=81px as the timeline moved from scroll 0 to 613px. The full-height rail therefore also covers the hosted status-text case; actual event text was verified locally above. No hosted geometry blocker was found.
