# Forecast Table Concepts

## Requested Direction

Lance requested eight visual options for the new website on December 2, 2026. The table combines the older desktop app's full forecast grid, the older website's colored cloud-percentage boxes, and the current website's forecast information. These alternatives are not an approved production design.

Each night has a Moon phase and day/date at the left, followed by three aligned lanes: cloud percentage, temperature in °F, and wind in mph. Adjacent equal displayed values merge independently within each lane. Weather, temperature, and wind icons are omitted. Mobile retains a readable table with horizontal scrolling and a fixed leading column.

## Concepts

| Concept | Main Difference |
|---|---|
| [1. Lunar Matrix](01-lunar-matrix.png) | Rounded colored blocks and quiet slate comfort bars |
| [2. Continuous Ribbons](02-continuous-ribbons.png) | Connected segments emphasize unchanged conditions |
| [3. Quiet Outlines](03-quiet-outlines.png) | Low-glare colored outlines and restrained fills |
| [4. Night Cards](04-night-cards.png) | Separate slate cards for each observing night |
| [5. Observatory Ledger](05-observatory-ledger.png) | Dense square geometry and technical gridlines |
| [6. Floating Tiles](06-floating-tiles.png) | Airier lifted tiles and stronger visual hierarchy |
| [7. Dark Window Tracks](07-dark-window-tracks.png) | Explicit astronomical-night rails and neutral edges |
| [8. Silver Horizon](08-silver-horizon.png) | Muted cloud segments with distinct temperature and wind bands |

[Open the gallery](index.html) for all eight images and full-size links.

Designer recommends **3. Quiet Outlines** for restrained viewing, or **8. Silver Horizon** for the most balanced cloud/comfort hierarchy. The precise darkness rails from **7. Dark Window Tracks** can be combined with another treatment if selected.

## Astronomical and Data Rules

The intended table spans astronomical night, from evening astronomical dusk to morning astronomical dawn. The Sun is at least 18 degrees below the horizon. Existing src/domain/astronomy.ts calculates those crossings and exposes dark intervals, as inspected by Coordinator.

Use one time scale across the nights, clip each night's cells to its actual dark intervals, and keep outside-night regions neutral. Do not round darkness outward to sunset, sunrise, or a whole-hour boundary. Midnight alone does not break a continuous observing interval.

Merge equal displayed values only when their source intervals are adjacent, available, and inside the same continuous dark segment. Missing data and gaps break a run. Cloud, temperature, and wind merge boundaries are independent. The numerical percentage remains visible alongside color; this is cloud cover, not a complete telescope-quality rating.

## Reference and Review Evidence

The primary Coordinator inspected both production https://clearnightsky.ailabs.com/ and the older web project at http://127.0.0.1:5175/ in a real browser. The production reference uses centered navy/slate surfaces, cool silver typography, compact controls, a mountain-and-stars hero, and rounded night rows. The older site uses tinted green, amber, orange, and red percentage boxes within day cards.

Designer read DESIGN.md and the project concept workflow. Designer could inspect the production accessibility state, but native screenshot capture in the subagent reported that IAB visibility was unsupported. The actual current visual reference observations above came from Coordinator, not an independent Designer browser inspection.

Designer generated all eight images separately with the built-in image_gen provider and inspected each returned image for legibility, the three metric lanes, Moon/day/date placement, merged runs, and a phone viewport showing only part of the table. Images 1 and 8 received targeted image-generation edits: image 1's duplicate rightmost temperature was corrected to 36°F; image 8's adjacent Thursday 38°F bars were merged. Final outputs were inspected again.

## Interpretation Limits

These are static visual concepts, not implemented or tested responsive interfaces. Four representative nights are shown at a readable scale as a preview of the seven-night table. The dates, Moon phases, dark-window times, temperatures, wind values, and precise bar positions are illustrative. Some values differ across generated alternatives; they do not change the data contract or establish real forecast facts.

The compact surrounding header helps compare the table; it does not approve replacing the existing hero, location controls, brand artwork, or other-good-nights section. Generated brand marks are incidental and must not replace the approved production icon. Retain current production features unless Lance separately requests a change.

Before implementation, confirm the chosen concept or combination. Then use deterministic data-driven widths, current calculated Moon phases, actual astronomical boundaries, missing-data states, accessible colors, and browser checks at desktop and narrow widths. Selection has not yet occurred.

## Generation Provenance

The built-in image_gen tool generated eight images and two targeted edits. Original generated files remain under C:/Users/lance/.codex/generated_images/01a23a3d-8ab8-7910-8b8d-613cbe3751ab. Final copies live beside this file.

[Prompts and source paths](prompts.json) preserve the common prompt, eight design directions, selected generated-file mappings, and edit notes. No CLI/API fallback was used.
