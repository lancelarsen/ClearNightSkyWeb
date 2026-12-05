# Vespera II Suitability QA

## Reviewed State

I reviewed the working changes based on `137442c`, including the final imaging-value calibration, on December 5, 2026. I read the QA charter, Testing and Development guides, task handoff, architecture contract, affected domain code, shared-highlight consumer and Settings copy. I changed only the two assigned component test files and this record.

Final reviewed SHA-256 values:

| Source | SHA-256 |
|---|---|
| `src/domain/vespera-suitability.ts` | `7962C8B5D1AD62DE7B942B2BF63252867361F2BCE72EC15B010674D7941828D4` |
| `src/domain/target-selection.ts` | `D1562F13AFE851B7DBE4B6D4794FAF9A051AAE5EFA5D759914E6BE89C77B6F1A` |
| `src/domain/night-highlights.ts` | `B214EC94C0279F5341A4E84C43A3C5B55AF240A94755EC40025E0A96A93F7A6E` |
| `src/components/HighlightList.tsx` | `F8B0C9376031C02C3CA6A97026BF78DA13CC2803B41D970D78579F3600994435` |

## Findings and Corrections

I reported two boundary defects during review. The Developer corrected both: incomplete dimension arrays now produce unknown framing with no pixel estimate, and a deep-sky best-placement sample must be strictly before the selected session's end. Domain regressions cover both cases.

The first real-catalogue probe selected NGC1560 and NGC2146 throughout an all-clear week. Coordinator independently observed the same result in the app and authorized the additional footprint-and-brightness ranking ahead of duration. I verified the final implementation with actual bundled catalogue records. M42's 312-minute session now outranks NGC2146's 688-minute session without an object-name special case. No source blocker remains in the reviewed scope.

## Acceptance Evidence

| Criterion | Result and Evidence |
|---|---|
| Two-axis native/mosaic framing and unknown data | Satisfied by domain boundaries, reversed axes, invalid/missing dimensions and brightness cases. Oversized candidates are excluded before exact scans. |
| Useful imaging scale and brightness affect selection | Satisfied by compact/tiny cases, galaxy-only surface-brightness caution, the real-object comparison and final full-catalogue output. Unknown measurements do not receive an invented imaging value. |
| Continuous clear sessions | Satisfied by tests that distinguish a qualifying continuous interval from a larger total of disconnected fragments. Overlap is merged without double-counting Moon minutes. |
| Selected time and full visibility | Satisfied by strict end-boundary containment tests and the real seven-night probe. Full visibility windows remain separate and contain each chosen session. |
| Static reasons once; accurate nightly conditions | Satisfied by new component coverage requiring one shared fit/source/equipment explanation, distinct dated Suggested/Potential windows and independent clear/Moon reasons. Full visibility cannot replace the narrower displayed session. |
| Honest uncertainty | Satisfied by an integrated assessment/rendering case with missing dimensions and magnitude. It shows unknown framing/brightness and an unconfirmed potential session without a fabricated pixel size, native fit or clear-weather claim. |
| Existing meteor, pair and forecast behavior | Satisfied in source and the passing suite, including existing meteor precision/visibility, per-date pair geometry, JPL reference, recommendation and immutability cases. The changed ranking applies only to deep-sky targets. |
| Bounded work and free sources | Satisfied in source and runtime: 48 shortlisted candidates per night and at most two returned deep-sky targets. No new service, dependency, paid source or telescope connection is introduced. |
| Browser presentation | Designer reports production-v49 comparison and local Chromium checks at 1440, 390 and 320 pixels, including long, mosaic and unknown-data fixtures. That record predates the final target-ranking calibration. Coordinator owns the final actual-target browser/build/release checks. I did not repeat browser verification. |

## Commands and Runtime

With Node 24.22.3 selected through the documented process-local PATH, I ran `npm run lint`, `npm run typecheck` and `npm test` on the final calibration. All passed: **279 tests across 22 files**. An earlier focused component/domain run passed 37 tests before the final calibration. `git diff --check` passed; Git reported only existing CRLF-to-LF normalization notices for the architecture/data documents.

I independently ran the bundled 12,094-target catalogue through seven Madison observing nights beginning December 5, using continuous 5% cloud conditions and calculated astronomical darkness/Moon intervals. The timed seven-night `buildNightHighlights` pass took **445 ms** on this host. All seven shortlists contained 48 candidates; each result returned two deep-sky targets, M42 and IC1805. Assertions confirmed qualifying continuous clear sessions, bounded Moon-below duration, best-placement times strictly inside sessions, containment in full visibility and unchanged catalogue/forecast input objects.

The exact-record comparison used bundled `ngc1976`, `ngc1560` and `ngc2146` data. An initial probe selector also matched `ngc2146a`; I corrected the probe to exact IDs before the passing comparison. This was a probe-selection error, not an application failure.

## Limits

The ranking remains a documented planning heuristic. These checks do not validate captured image quality, actual framing orientation, filter suitability, exposure length, local obstructions or physical Vespera/iPhone behavior. The runtime measurement is one local catalogue pass, not a device performance guarantee. Final build, hosted delivery and post-calibration browser evidence belong to Coordinator's release record.
