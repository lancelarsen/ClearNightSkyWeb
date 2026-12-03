# Night Cards Refinement

## Selected Combination

Lance selected concept 4, Night Cards, then requested a matching oval-outline day/time header and continuous metric strips with curvature only at each strip's two outer ends. A later instruction removed the visible Seven-Night Forecast heading. Lance then selected concept 5's top header arrangement: brand, location, and recommendation in one desktop band, with those elements stacked on mobile.

The [refined concept](04-night-cards-refined.png) combines these instructions. The [original Night Cards](04-night-cards.png) and [Observatory Ledger](05-observatory-ledger.png) remain unchanged.

## Inspection

Designer viewed the source images, generated the edit with the built-in image_gen tool, and inspected each returned rendition. The first pass matched header and card outlines but rounded the cloud/wind group instead of every individual metric lane. The second pass corrected each lane's full outer-end curves and removed the forecast heading. The third pass applied the selected concept 5 header while preserving the refined table.

The final image shows the compact desktop header and stacked mobile header, the matching oval day/time outline, separate night cards, three continuous metric strips with square flush internal joins, Moon/day/date labels, merged spans, and a horizontally cropped phone preview. The forecast heading is absent in both views. This is visual concept evidence, not implemented responsive behavior.

All sample dates, phases, values, and exact time proportions remain illustrative. The generated observatory glyph depicts the selected header concept; production should retain the approved brand asset unless Lance separately approves an icon change. This refinement does not change forecast horizon or astronomy/data contracts.

## Source and Prompts

Final generated source: C:/Users/lance/.codex/generated_images/01a23a3d-8ab8-7910-8b8d-613cbe3751ab/exec-d9e1d67e-684e-40de-9d3a-6f982451f01a.png

Built-in image_gen editing was used, with no CLI fallback.

### Initial Edit

```text
Use case: ui-mockup edit. EDIT THE PROVIDED NIGHT CARDS CONCEPT IMAGE. Keep its complete desktop-and-phone composition, navy/slate palette, starry mountain header, readable typography, all Moon/day/date positions, all sample numeric values and merged temporal spans. Do not redesign the page or add metrics. Rename the sheet title "4. Night Cards — Refined" if space permits. Keep "Illustrative Data".
Make ONLY these precise geometric refinements in BOTH desktop and mobile:
1. Each of the four night cards retains its separate thin SILVER OVAL / CAPSULE-STYLE OUTLINE and dark slate background. Gently increase corner radii to give the desired rounded oval-outline treatment, consistent across all cards.
2. The single DAY / DATE plus hours header row is ONE separate elongated oval-outline/capsule strip with EXACTLY THE SAME thin silver border, dark slate fill and rounded corner treatment as the night cards. It must not remain a squared rectangular header. Its outside ends clearly curved. Preserve every hour label and alignment.
3. MOST IMPORTANT: Each Cloud, Temp, Wind horizontal metric lane is ONE CONTINUOUS UNBROKEN SEGMENTED STRIP. Apply a single rounded clip mask to the ENTIRE lane, with curved corners ONLY at the far-left beginning of the first segment and the far-right end of the last segment. Every interior boundary between values is perfectly VERTICAL, SQUARE, FLUSH, gapless, with a fine straight 1px separator. NO inner rounding, NO individual pill segments, NO black notches where segments meet. There must be ZERO interior concave corners. Think one CSS pill container with overflow:hidden and square-edged child segments. Existing merged equal-value spans remain merged. Three lanes are separated vertically by narrow dark gaps; don't merge different metric lanes.
Preserve original 4-night labels and numeric labels: Wednesday cloud 60%,30%,10%,20%,40%; temp42°F,40°F,38°F,36°F; wind6mph,4mph,3mph. Preserve other nights' values. No cloud icons, no temperature/wind icons. Only Moon at night label.
PHONE must show the same continuous strip behavior: the left edge of each visible lane rounded, internal joins square/flush, right content clipped naturally by viewport with NO fake rounded end at the viewport crop. Keep horizontal scroll cue. Do not squash all hours onto phone.
No extra annotations, arrows, callouts, legends or prose. Sharp professional high-resolution UI presentation.
```

### Lane and Heading Correction

```text
Edit this existing UI mockup precisely. Preserve all sample data, colors, Moon/day/date, four night cards and desktop plus phone composition. Two changes only:
A. REMOVE the large "Seven-Night Forecast" heading from BOTH desktop left and phone right. Remove its blank vertical space; move the DAY/DATE and hours header strip upward to directly below the location/recommendation strip, then move night cards up. Do not replace it with another heading. Keep the presentation label "4. Night Cards — Refined" outside UI.
B. Each Cloud, Temp, and Wind lane must be its OWN independent elongated capsule with full rounding at BOTH its left and right ends: all four exterior corners of each metric lane have radius half that lane's height. Right now temperature lane has square ends and cloud/wind partly share one outer contour. CORRECT that: three separate capsule strips with narrow DARK VERTICAL SPACING between them. For the temp lane specifically, leftmost42°F etc has semicircle left end, rightmost36°F etc semicircle right end. Cloud lane independently has semicircle left+right ends; wind lane independently too. Interior joins within a lane remain perfectly square flush vertical straight1px separators: no gaps, no individually rounded middle segments, no concave notches. A single rounded container per metric lane clipping square color segments. Apply desktop and phone; phone right-hand viewport crop stays square cut-off because table continues offscreen. All other features unchanged.
```

### Selected Header Combination

```text
Edit IMAGE1 as the base; IMAGE2 is ONLY a visual reference for its TOP HEADER, NOT its table.
IMAGE1 contains selected Night Cards refined table. Preserve its complete oval-outline night cards, oval DAY/DATE+hour header, and three separate continuous capsule strips per night with fully curved outer lane ends and perfectly SQUARE FLUSH interior joins. Preserve every data label, moon/day/date position, slate/navy/colored lanes, desktop+phone presentation. Do not introduce the grid-style table from IMAGE2.
Replace ONLY the top website header arrangement with IMAGE2's compact Observatory Ledger header:
DESKTOP: ONE compact horizontal starry mountain-background band, brand at far left ("Clear Night Sky" with simple observatory silhouette glyph as in image2), then thin vertical divider, location "Middleton, WI" in the middle with small location pin, then divider, then a restrained slate rounded rectangular recommendation card at right containing small title "BEST TIME TO STARGAZE" above bold "Monday • 9 PM to 2 AM". All three items share ONE horizontal band rather than IMAGE1's two separate rows. Copy IMAGE2's compact proportions and the low mountain silhouette across that band.
PHONE: stack header as in IMAGE2: brand and menu on the first row against stars/mountains, then location "Middleton, WI" on its own line, then a full-width dark slate outlined recommendation card with the same two-line label and time. No side-by-side location and recommendation on phone.
NO "Seven-Night Forecast" heading ANYWHERE: after these headers, immediately show the matching oval DAY/DATE+hour header then four night cards.
Keep title outside UI "Night Cards + Observatory Header" and bottom note "Illustrative Data". No explanatory callouts, no arrows.
Also ensure phone is a CROP of a horizontally scrolling wide table, so right-hand clipped metric lanes do not show false rounded end caps before their actual offscreen ends. Fixed Moon/daydate left. Interior bar joins stay square. Layout should be polished, crisp, compact and readable.
```
