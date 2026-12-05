# Full-Height Night Color Strip

Lance requested that the 15px night-summary color strip continue beside that evening's event text. Preserve its existing cloud-color calculation, date/Moon position, accessible description, fixed card outline and horizontal scrolling behavior.

Designer `/root/designer` owns the scoped ForecastTable markup/styles and browser comparison against production v55. The strip should span weather and highlights rows while date/Moon remain aligned with the weather. Acceptance requires matching the card's inner top/bottom, unchanged horizontal position at both scroll extremes, readable event text and intact rounded borders at desktop/390/320 widths. Also check Red Mode and nights without event text.

Coordinator owns source review, existing component tests, lint/build, scoped commit/push and the authorized Sites publication. No new domain behavior or native goal is involved.

## Verification

The existing accessible strip moved into a full-height sticky rail. Its width, cloud tone, title tooltip and accessible description remain unchanged. The date/Moon heading still occupies only the weather row, and the rail does not block other interactions.

Coordinator passed all 22 ForecastTable/NightHighlights tests, full lint and the production build including TypeScript. Designer checked real event and no-event cards at 1440/390/320px: strip bounds are exactly 1px inside the card, width remains 15px, and x position stays fixed while phone tracks scroll 613/683px. Text padding, rounded borders and Red Mode remain intact. Coordinator inspected the 390px capture. The local NWS grid needed a browser-only forward to the published endpoint for the visual check; response data was unchanged. Physical iPhone behavior was not tested. Publication is pending.
