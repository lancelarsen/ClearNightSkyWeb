# Vespera II Suitability Architecture

Owner: Architect. This record describes the implemented domain contract and separates source review from acceptance evidence.

## Boundary

Refine deep-sky target selection and its concise explanation. Do not change meteor activity, planet-pair calculations, weather recommendations, source fetching, storage, or telescope connectivity. Keep complete astronomical visibility windows and add a separate preferred imaging session. Target suitability is a planning estimate, not a promise of image quality.

The [official Vespera II specification](https://vaonis.com/pages/product/vespera-ii) supplies the 150 by 84 arcminute native field, 259.8 by 145.8 arcminute maximum mosaic field, and 2.39 arcseconds per pixel. Catalog dimensions alone do not establish sensor orientation or actual framing. The user has not supplied filters, exposure preferences, local light pollution, or obstructions; do not invent those inputs.

## Implemented Types

`DeepSkyHighlight.suitability` uses `VesperaSuitability`: `tier` (`preferred`, `challenging`, `unknown`, `unsuitable`), `framing` (`native`, `mosaic`, `oversized`, `unknown`), `scale` (`comfortable`, `compact`, `tiny`, `unknown`), nullable numeric `estimatedMajorPixels`, `imagingValue`, and `surfaceBrightness`, plus `reasons` and `cautions` string arrays. This object-level metadata can appear once when a target is shared across nights.

Per-night `selection` uses `DeepSkySelection`: non-null `window` (`TimeInterval`), `weather` (`clear` or `uncertain`), numeric `durationMinutes` and `moonlessMinutes`, and `reasons`. Both highlight fields are optional for legacy fixtures but populated at runtime. Retain each shared target's complete nightly occurrence so a common title does not imply common imaging times or weather. `bestTime` and `maxAltitudeDegrees` describe the selected session.
## Practical Defaults

Use both valid positive dimensions, sorted into major and minor axes. A 10% framing reserve gives native bounds of 135 by 75.6 arcminutes and mosaic bounds of 233.82 by 131.22 arcminutes. Identify the assumed orientation as a framing check. A target larger than those mosaic bounds is oversized for this whole-object suggestion; it could still be a deliberate crop, which is not the default recommendation.

Coordinator selected a 5-arcminute major-axis preference for useful image scale. Smaller targets are compact and challenging rather than impossible. At the documented pixel scale, 5 arcminutes span about 125 pixels and 2 arcminutes about 50 pixels. These are nominal samples, not resolved detail. Missing or invalid dimensions produce unknown fit and no invented pixel estimate. Known framing data must not turn unknown brightness into a claim of an easy target.

When a galaxy has valid V magnitude and both dimensions, the optional average surface-brightness proxy is `V + 2.5 * log10(pi * majorArcmin * minorArcmin / 4 * 3600)`, in magnitude per square arcsecond. A value above 23 can flag a diffuse, more demanding candidate. This threshold is an implementation heuristic; catalog dimensions have heterogeneous measurement boundaries, and a uniform ellipse does not describe a galaxy's central concentration. Do not describe the proxy as a measured catalog surface brightness.

Do not apply this uniform-area proxy to star clusters or nebulae. Resolved stars and structured emission make that comparison misleading. The [OpenNGC guide](https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/NGC_guide.txt) distinguishes total V magnitude from separately named central-star fields; the current imported total V field must not be mislabeled as central-star brightness. No filter or exposure prescription follows from these inputs alone.

Apply a suitability gate before weather preference: oversized or unsupported targets should not become normal picks merely because they have many clear hours. Among viable candidates, a known continuous clear session of at least 30 minutes sorts first, so a suitable mosaic target with clear weather can outrank a cloudy native-field target. Then prefer tier (preferred, challenging, unknown), framing (native, mosaic, unknown), scale (comfortable, compact, unknown, tiny), descending imaging value, session duration, Moon-below-horizon duration, altitude, and stable ID. Unknown or challenging candidates remain honest fallbacks, not objects falsely promoted to an ideal fit.

## Imaging Value

For valid dimensions and known V magnitude, `imagingValue` is `min(60, sqrt(majorArcmin * minorArcmin)) + 2 * max(0, 12 - V)`. Otherwise it remains null and contributes no ranking bonus. The capped geometric-mean footprint rewards extent across both axes; the brightness term prefers known brighter candidates within the earlier suitability gates. This prevents a small, narrow target from outranking a substantially larger bright target solely through a longer window. Native framing still precedes mosaic framing in ordering.

This is an uncalibrated selection heuristic, not an image-quality score, visibility probability, exposure estimate, or percentage. It does not override continuous clear-session eligibility, suitability tier, framing, or scale. Galaxy surface-brightness caution remains separate.

## Continuous Session Contract

Intersect each exact above-30-degree dark visibility interval with the union of known green-cloud intervals. Choose a single continuous qualifying session of at least 30 minutes. Two short clear fragments separated by clouds, missing data, daylight, or a visibility gap must not add up to one clear session.

If no continuous clear session qualifies, choose a useful astronomical visibility interval and mark weather uncertain. This preserves planning opportunities when weather is unavailable or unsuitable without calling them clear. Compute Moon-below-horizon overlap only inside the selected session. Prefer the highest sampled altitude inside that session for `bestTime`; neither a global nighttime maximum nor an elapsed recommendation window may silently replace it.

Keep static framing reasons separate from nightly reasons. Examples are "Native-field size", "Mosaic needed", "Compact target", and a measured continuous clear duration. Show unknown metadata as a caution. Reasons must reflect the actual selected inputs and remain short enough to read in both unique-night and shared-target presentations.

## Acceptance

- Test both dimensions at native and mosaic boundaries, reversed axes, missing axes, invalid sizes, compact targets, and oversized targets.
- Test the galaxy proxy formula and unknown inputs; verify clusters and nebulae do not receive that proxy's penalty.
- Test a long continuous clear session against a longer sum of disconnected fragments. Gaps and missing weather must break continuity.
- Assert `bestTime` is inside `selection.window`; clear and Moon-below-horizon minutes cannot exceed that session's duration.
- Preserve full visibility windows, immutable input objects, deterministic ordering, and per-night shared occurrences.
- Verify meteor, planet-pair, and Best Time to Stargaze behavior remains unchanged.
- Check concise reasons and cautions in desktop, narrow, unique-night, and shared-highlight views. A passing domain check does not replace browser review.

## Evidence State

Architect reviewed the implemented suitability module, continuous-session selection, approximate shortlist, and deep-sky integration. The former summed-overlap ranking has been replaced; full visibility windows remain separate from the chosen session. API ingestion, source metadata, meteor and close-pair calculations, and weather recommendation contracts are unchanged. Coordinator and Developer own final test and browser evidence; this documentation review does not claim those acceptance checks are complete.
