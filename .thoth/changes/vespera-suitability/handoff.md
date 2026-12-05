# Vespera II Suitability and Pick Explanations

## Authorized Scope

Lance requested telescope-specific assessment before selecting nightly imaging targets and a short explanation for each choice. Keep free astronomy sources and the approved forecast, shared-highlight and Settings presentation. Do not change weather recommendation rules, meteor events or planetary pair geometry.

## Implementation Plan and Acceptance

1. Architect defines suitability and selection contracts from Vespera II native/mosaic dimensions and existing catalogue metadata. Developer implements pure domain assessment and ranking, with bounded work across the full catalogue.
2. Coordinator displays static framing/scale reasons per target and changing clear-window/Moon reasons per night. Shared items must not reuse one night's conditions for all dates.
3. QA verifies framing limits, compact/unknown data, galaxy brightness proxy, continuous clear intersections, ranking order and best-time containment; measure seven nights with the real catalogue. Designer compares the current production reference at desktop and 390/320-pixel widths, including long and uncertain reasons.
4. Run lint, TypeScript, the test suite and production build; perform release review, commit/push and publish through the standing Sites workflow. Verify the hosted astronomy/forecast UI and record the matching deployment.

Acceptance requires two-dimensional framing with a documented margin, explicit mosaic and unknown-data states, unsuitable targets excluded from normal picks, useful image scale influencing selection, and no claim that a heuristic predicts actual image quality. Known continuous clear windows rank ahead of conditional opportunities among viable targets. The suggested instant must be within the selected interval. Unknown weather or magnitude must never become a fabricated observation. Frame orientation, site obstructions, filters and exposure requirements remain explicit limits where not modeled.

## Specialists and State

Actual assignments: `/root/architect` owns contracts and architecture/data documentation; `/root/developer` owns the domain implementation/tests; `/root/designer` inspected production v49 and owns final visual verification. Coordinator owns UI integration and publication. QA and Gatekeeper join the final verification. No native goal was created.

## Implemented Behavior

Deep-sky selection now assesses both catalogue dimensions against Vespera II native and mosaic framing with a 10% reserve, estimates image scale, and treats compact or diffuse galaxies as more demanding. Missing size or visual magnitude remains unknown. Oversized whole-object targets are excluded from normal picks. Among viable targets, known continuous clear sessions rank first; suitability, framing, scale and a documented footprint/brightness preference follow before duration, Moon-below-horizon time and altitude.

An initial real-catalogue review showed smaller northern galaxies beating Orion because of longer availability. Coordinator authorized a footprint-and-brightness comparison within suitability groups. The final real-record regression selects M42 ahead of NGC1560 and NGC2146 without a name whitelist. This preference is an uncalibrated planning heuristic, not an image-quality percentage.

Each target shows concise framing and pixel-size reasons; each date has its own selected continuous window, best-placement time and clear/Moon explanation. Conditional opportunities say Potential Window and Clear Forecast Unconfirmed. Shared targets retain one static assessment and distinct nightly conditions. Settings explains the criteria and limits. No weather recommendation, meteor, planetary-pair, ingestion, paid-service or telescope-control behavior changed.

## Verification

QA independently passed lint, TypeScript and all 279 tests across 22 files on the final source. A seven-night calculation across 12,094 catalogue targets took 445 ms on this desktop, with 48 candidates scanned per night and two deep-sky picks maximum. Source hashes match the reviewed files. The Coordinator's final production build passed: 2,231 Vite modules, 353.21 kB JavaScript (118.44 kB gzip), and a Worker with 23 embedded assets.

Designer compared production v49's established highlight and Settings presentation with local 1440/390/320-pixel layouts, including long names, mosaic and unknown-data fixtures. A final actual-data refresh after calibration selected Great Orion Nebula (M42) and IC1805 at desktop and 390 pixels, with no page or prose overflow. Physical iPhone/telescope behavior and captured image quality were not tested. See the adjacent architecture, design and QA records for exact evidence and remaining model limits.

## Publication Receipt

Source `5857513aa0478e3c0fe6e6890244a3cafbb0e1aa` was committed and pushed to origin/main and the existing Sites source repository. The supported helper packaged the tested output outside the checkout. Sites accepted archive SHA-256 `53a2ded2acaa8be9fde04eca844ce1660e93c9ce3751fa2d86fc291cb1037c94` (8,898,560 bytes), saved version 50 as `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_6d845919b8e0819195c70565b9b695bd`, and deployment `appgdep_6b1450d4b5588191b0d9babe7af035a9` succeeded at 2026-12-05T17:58:50.065859+00:00.

The custom domain returned HTTP 200, the matching `index-DoxGy8NM.js`, and app version `2026.12.05.115705`. The hosted catalogue returned 12,094 targets and two meteor showers; both source caches were current and not stale. NWS point lookup returned grid MKX 38,64 and America/Chicago. An initial shell probe used incorrect top-level catalogue fields; inspection of the actual nested `catalog.deepSky` and `catalog.meteors` fields confirmed the counts above.

Designer independently checked the hosted real forecast at 1440 and 390 pixels: M42 and IC1805, frame/pixel assessments, distinct Suggested/Potential windows, nightly clear/Moon reasons and Settings criteria all populated. The newer NWS issue changed the December 7 suggested windows compared with the earlier local snapshot. No page/prose overflow, console errors or page errors were observed. Public access, the existing domain and free sources are preserved. Version 49 remains the documented rollback target; no rollback was needed or exercised.
