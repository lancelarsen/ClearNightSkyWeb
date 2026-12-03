# Precipitation And Moon Lane Refinement

## Scope

The requested concept adds Precip and Moon below Cloud, Temp, and Wind on every night. It preserves the selected compact Observatory header, subtle slate outlines, oval night cards and hour header, merged spans, and rounded outer strip ends with square interior joins.

[Refined Concept](04-night-cards-precip-moon.png) uses [Subtle Outline Concept](04-night-cards-subtle-outlines.png) as its source. No application source was changed.

## Visual Review

- Desktop and phone each show all five lanes for four nights.
- Precip uses muted blue probability percentages with merged adjacent values.
- Moon uses dark Below Horizon and silver Above Horizon portions. Rise labels show 12:33 AM, 1:44 AM, 2:54 AM, and 4:03 AM.
- The phone crops early hours, showing Below Horizon and retaining its horizontal-scroll cue.
- Left-side phases are illustrative waning phases, separate from horizon availability.
- No weather, temperature, wind, or precipitation icons were added. The Seven-Night Forecast heading remains absent.
- One targeted correction improved late-night boundary placement and corrected the illuminated side of phase art.

The image demonstrates the visual treatment, not exact ephemeris or pixel-accurate time scaling. Some generated boundaries remain approximate against hour labels. Implementation must calculate actual rise/set times and exact astronomical-dark clipping. No set event falls within these illustrative night windows; a footer explains that rise/set events appear when within dark hours. Brand artwork remains schematic and does not replace approved production assets.

## Generation Evidence

Built-in image generation edited the existing concept, followed by one targeted image edit. Both rendered outputs were visually inspected.

Selected output: C:/Users/lance/.codex/generated_images/01a23a3d-8ab8-7910-8b8d-613cbe3751ab/exec-7fe6073a-7d0e-4dc1-8ed9-5e2ea199fde9.png

## Initial Edit Prompt

```text
Edit the attached approved Clear Night Sky design concept image. Preserve its visual design and composition, desktop left and tall phone right, but enlarge canvas HEIGHT substantially as needed to show all four nights comfortably with FIVE readable lanes per card. This is a precise UI refinement, not a redesign.

KEEP: compact horizontal desktop brand/location/best-time header over starry mountain panorama; stacked mobile brand/location/best-time header; no Seven-Night Forecast heading; navy background; thin muted low-contrast slate gray outlines (never white heavy outlines); capsule oval DAY / DATE hourly header; separate oval outline night cards; Moon phase plus day/date pinned left; hourly shared timeline only astronomical dark interval. Preserve cloud/temp/wind existing data and colors and merged spans. Every metric lane is ONE continuous horizontal strip, curved ONLY at far left and far right outer ends; all interior joins square flush thin separators, no individually rounded segments.

ADD to EVERY night exactly two lanes so vertical order is Cloud, Temp, Wind, Precip, Moon. Explicit text labels, no weather/temp/wind/precip icons.
PRECIP lane: subdued muted blue probability percentages, adjacent identical values merged into wider spans. Wednesday 0% for first 8 hours then 10% then 20%; Thursday 20%,40%,60%; Friday 10% then 0%; Saturday entire lane one merged 0% span.
MOON lane: a continuous dark-slate Below Horizon section before moonrise, then subdued silver-gray Above Horizon section after moonrise. This is moon altitude availability not phase or cloud probability. Exact transition markers and clear labels: Wed Rise 12:33 AM, Thu Rise 1:44 AM, Fri Rise 2:54 AM, Sat Rise 4:03 AM. Moon below horizon BEFORE each transition, above AFTER. Place each rise at appropriate hour along 6PM to6AM axis. Give Moon lane sufficient height for labels; place the event timestamp just above or inside the transition with no collision with Precip lane. Show Below Horizon and Above Horizon text within corresponding segments where space permits; smaller but readable for narrow final segment. There is no moonset during the displayed night, so do not fabricate any set event or put noon within this nighttime axis. Small subtle footer: Moon Rise/Set Shown When Within Dark Hours. Illustrative sample data, not an ephemeris.
At left show simple LEFT-LIT WANING moon phases consistent approximately with progressively later after-midnight rise times (about last quarter to waning crescent), separate from Moon timeline lane. Existing example dates Wed Dec2 Thu Dec3 Fri Dec4 Sat Dec5 retained as illustrative samples, not real ephemeris claims.
Phone: retain pinned day/date and show horizontal clipped early-hour portion of the same five lanes for all four nights; no invented rise events in early hours. Entire Moon early-hour lane is Below Horizon and continues beyond right crop. Enlarge phone/canvas height so all five lanes per night remain readable without collision. Preserve horizontal-scroll cue. Desktop show the entire timeline and all rise events.
Presentation title can remain Night Cards + Observatory Header, add small subtitle Five Forecast Lanes if helpful. Keep Illustrative Data footer. Deliver polished crisp desktop and mobile concept image with all requested geometry unchanged except increased card height for added lanes.
```

## Targeted Correction Prompt

```text
Make a narrowly targeted correction to this exact UI concept. Preserve everything including five lanes per night, compact header, thin subtle outlines, capsule ends and square internal joins, all typography/layout/colors and mobile. Correct ONLY Moon timeline boundaries and phase artwork. The desktop Moon bar runs from x368 to1189 on this 1672px-wide image: times across header6PM at390, midnight772,1AM837,2AM904,3AM968,4AM1035,5AM1100,6AM1165. The boundaries must precisely align:
Wednesday Rise12:33AM at x807 (just right of12AM). Below Horizon dark before807, Above Horizon silver afterward.
Thursday Rise1:44AM at x886 (between1AM and2AM closer2AM). Dark before886 silver afterward.
Friday Rise2:54AM at x962 (just before3AM). Dark before962 silver afterward.
Saturday Rise4:03AM at x1038 (just after4AM). Dark before1038 silver afterward. For Saturday narrow silver portion, Above Horizon can be two short lines smaller text; event Rise4:03AM label may sit inside dark area ending at marker, NOT need fit inside silver. Similarly Friday event label can be on dark side immediately preceding boundary. Each event label should touch its boundary without text collision; state labels centered in own dark/silver segments. Keep continuous strip. Do not shift event boundaries merely to fit text.
Replace Moon phase discs at left in desktop AND corresponding phone: Wednesday left-lit halfmoon(last quarter); Thursday left-lit crescent about35percent; Friday left-lit crescent25percent; Saturday left-lit slimcrescent15percent. These are WANING phases and bright side must be LEFT. No changes to other metric values. Mobile early hours show entirely Below Horizon with no rise marker in early-hour crop. Do not add moonset inside displayed night. Keep footer about rise/set inside dark hours. This is illustrative design data.
```
