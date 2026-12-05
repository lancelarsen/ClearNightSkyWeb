# Full-Height Night Color Strip

Lance requested that the 15px night-summary color strip continue beside that evening's event text. Preserve its existing cloud-color calculation, date/Moon position, accessible description, fixed card outline and horizontal scrolling behavior.

Designer `/root/designer` owns the scoped ForecastTable markup/styles and browser comparison against production v55. The strip should span weather and highlights rows while date/Moon remain aligned with the weather. Acceptance requires matching the card's inner top/bottom, unchanged horizontal position at both scroll extremes, readable event text and intact rounded borders at desktop/390/320 widths. Also check Red Mode and nights without event text.

Coordinator owns source review, existing component tests, lint/build, scoped commit/push and the authorized Sites publication. No new domain behavior or native goal is involved.

## Verification

The existing accessible strip moved into a full-height sticky rail. Its width, cloud tone, title tooltip and accessible description remain unchanged. The date/Moon heading still occupies only the weather row, and the rail does not block other interactions.

Coordinator passed all 22 ForecastTable/NightHighlights tests, full lint and the production build including TypeScript. Designer checked real event and no-event cards at 1440/390/320px: strip bounds are exactly 1px inside the card, width remains 15px, and x position stays fixed while phone tracks scroll 613/683px. Text padding, rounded borders and Red Mode remain intact. Coordinator inspected the 390px capture. The local NWS grid needed a browser-only forward to the published endpoint for the visual check; response data was unchanged. Physical iPhone behavior was not tested.

## Publication Receipt

Source `6f187c7ea9e2a9c1e01deef87f69045ac07553cb` was committed and pushed to origin/main and the existing Sites source repository. The matching archive has SHA-256 `e65f59517996d65c0c152ad0274cb0e97f65658068c7d2c2f23d942514269436`. Sites saved version 56 as `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_9da3c5fdbb348191b9d31db80d79cc51`; deployment `appgdep_6b14795feaa88191aa42b77299a9d99f` succeeded at 2026-12-05T20:51:49.660196+00:00.

The custom domain returned HTTP 200, app version `2026.12.05.144907`, matching JavaScript `index-ClwB2F1V.js` and CSS `index-4wL30-an.css`. The live forecast endpoint returned populated cloud and temperature intervals. Designer verified the hosted 390px view with browser routing removed: the 15px strip spans the full card and remains at x=81px through 613px of horizontal scrolling. Hosted content showed a coverage notice; real event text was exercised locally as described above. Public access and the existing domain are unchanged.
