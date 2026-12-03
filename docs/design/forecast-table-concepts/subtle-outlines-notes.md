# Subtle Outline Refinement

Lance preferred the original Night Cards' subtle outlines over the brighter outlines in the combined refinement. The [updated concept](04-night-cards-subtle-outlines.png) uses muted slate-gray borders around the outer panel, time header, and night cards, including the phone view.

Designer viewed the [combined refinement](04-night-cards-refined.png), [original Night Cards](04-night-cards.png), and Lance's attached reference before editing with the built-in image_gen tool. One edit was generated and inspected. The final image visibly softens the outlines while retaining the compact concept 5 desktop header, stacked mobile header, absence of the Seven-Night Forecast heading, oval card/header shapes, three metric strips with rounded outer ends and square internal joins, Moon/day/date, sample values, and merged spans.

This is a generated design preview, not pixel-identical image processing or implemented UI. Forecast values, dates, phases, and time proportions remain illustrative. Original images were preserved. No application source changed.

## Source

C:/Users/lance/.codex/generated_images/01a23a3d-8ab8-7910-8b8d-613cbe3751ab/exec-e63dd94c-9fbf-4f92-b093-ab8c2c065c32.png

## Edit Prompt

```text
Precisely edit IMAGE1 (Night Cards + Observatory Header). IMAGE2 (original Night Cards) is ONLY a reference for thin subdued outline strength. IMAGE3 is the user's reference crop.
CHANGE ONLY OUTLINE STROKE COLOR / WEIGHT. In IMAGE1 the white outlines around every night card, the oval DAY/DATE+hours header, recommendation card, and outer desktop container are too bright and too heavy. Replace these bright-white outlines with THIN MUTED SLATE-GRAY, LOW-CONTRAST outlines matching IMAGE2's subtle original style. Approximate 1px hairline stroke #4a5668 at 60% opacity, no white rim, no glow, no bright halo, barely separated from navy/slate card surfaces. Apply same treatment in PHONE too. Any vertical separators beside day/date and in header should be subdued slate-gray instead of bright white. Keep text itself white/readable; DO NOT dim text.
STRICT INVARIANTS: Keep ALL geometric shapes, card radii and layout from IMAGE1 unchanged. Keep current COMPACT single-row desktop top header: observatory brand, location, recommendation card. Keep stacked phone header. Do NOT restore "Seven-Night Forecast"; that heading stays absent. Keep day/hour header same oval shape. Keep separate oval night cards. Keep Cloud, Temp and Wind as THREE distinct continuous capsule strips; each lane curves ONLY at far left and right ends, with perfectly square flush straight internal joins and thin dividers. Never restore individually rounded segments from IMAGE2. All values, merges, colors, Moon/day/date, illustrative label, header artwork, sizes, positions, and desktop+phone composition unchanged. This is a narrowly scoped border-strength correction only; not a redesign.
```
