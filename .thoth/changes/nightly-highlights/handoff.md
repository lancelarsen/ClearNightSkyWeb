# Nightly Astronomy Highlights

## Objective

Research credible astronomy event services, APIs, MCPs, and Vaonis resources, then add useful nightly highlights beneath the Moon track inside each forecast card. Use star bullets, concise descriptions, and source links opening a new tab. Include meteor showers, close celestial pairings, and suitable Vespera II targets. Preserve the approved forecast layout and ranking.

## Plan and Ownership

1. Researcher compares primary event sources, access requirements, coverage, and Vaonis capabilities. Record citations and applicability in research.md.
2. Architect defines isolated, location-aware calculations and their UTC/date contracts. Designer inspects the production forecast and specifies the responsive addition.
3. Coordinator integrates a sourced catalogue, domain results, star lists, and source context. Keep external calls optional or absent; the weather forecast must remain usable independently.
4. QA reviews meaningful astronomy, date-boundary, failure-state, and link tests. Designer compares desktop and narrow browser layouts, horizontal scrolling, and Red Mode.
5. Run lint, tests, and production build; complete release review, commit/push, publish the matching Sites version, and verify the live feature.

## Acceptance

- Each highlight belongs to the selected observing location and the card's full astronomical dark intervals. After-midnight times stay under the observing-night date; no redundant next-day or "night" suffixes.
- Meteor activity and predicted peaks are distinct. Annual catalogue coverage is explicit; expired or missing data cannot create false current events. Local radiant visibility and source applicability are checked.
- Close pairings are derived from actual sky positions and labeled accurately. No global event is promised locally when below the horizon.
- Vespera II suggestions are appropriate deep-sky objects with locally calculated times and official further-reading links. No claim of telescope control or unsupported API integration.
- Star bullets and descriptions appear below the Moon track inside the existing fixed rounded cards. At 1440, 390, and 320 pixels, date/Moon/color strips stay pinned while the existing lanes scroll. Highlight prose and links remain readable. Red Mode and keyboard focus remain usable.
- External links use HTTPS and open a new tab safely. Unknown data has an honest state; no fabricated fallback events.
- Existing weather, green-window ranking, location selection, Settings, and install behavior pass their regression checks.
- Primary-source research is retained with source dates, comparison, selected approach, and limitations. Final source, browser evidence, and deployment receipt support completion.

## Starting State

- Clean main at ca1a579, previous application source 5424913.
- Active native goal matches this objective. Previous goal work has not started; this intake establishes the current source and research evidence.
- Dispatched /root/research, /root/designer, and /root/architect with separate task-record ownership. Coordinator owns this handoff and integration.
- Vaonis support explicitly reports no public API plans. Use supported information links and independent local calculations rather than private telescope interfaces.

## Implemented Result

- Selected existing Astronomy Engine calculations with curated IMO 2026/2027 meteor facts and NASA HEASARC target coordinates. Research compared ten services and MCP options. No new dependency, account, secret, runtime astronomy request, or telescope-control boundary was added.
- Added 25 dated meteor records covering twelve selected showers in each year plus end-of-2027 Quadrantid activity without an invented 2028 peak. Meteor windows stop at verified coverage. Peak precision is retained.
- Calculated locally visible Moon/planet pairings and two deep-sky imaging picks from twelve sourced targets. Results use full astronomical darkness independently of weather or elapsed time; original green-window ranking stays unchanged.
- Added star-bullet lists with contextual source-title links in the right-hand part of each card below the Moon bar. Highlight prose stays pinned while weather lanes slide. Settings contains source/method information, calendar coverage, and official Vaonis planning/monthly guides.
- No extra next-day or "night" suffix is added to observing-window labels. A meteor's predicted peak retains its own essential date, which may be outside the displayed night.

## Specialist Evidence

- `/root/research`: ten-source comparison, IMO annual numeric records, Vaonis API limitations, NASA HEASARC catalogue probe, source/date/precision notes in research.md and meteor-data.json.
- `/root/architect`: isolated calculation contracts and eleven domain regressions in architecture.md. Independent NASA JPL Moon/Jupiter altitude and separation comparison agrees within 0.01 degree. Seven-night desktop calculation took 213 ms cold and 162-170 ms warm.
- `/root/designer`: existing production reference plus implemented title-link lists, sticky layout, compact states, real Chromium screenshots and new-tab interaction in design.md.
- `/root/qa`: seven additional actual-catalogue regressions and source review in qa.md. Three findings corrected: stable memoization across minute/weather updates, a coverage notice on the first affected night, and timed rather than date-only peak ranges.
- `/root/gatekeeper`: release review recorded separately in release.md.

## Verification

- Final Node 24 lint, type checking, all 221 tests across 15 files, and client/Worker production build passed. An initial Settings link-list assertion still expected only the four old sources; the corrected assertion requires all ten authorized links and passed in the final full run.
- Designer's Chromium checks at 1440, 390, and 320 pixels cover fixed borders/date/color strip and highlights, sliding hours/icons/bars, Red Mode, keyboard focus, and a NASA link actually opening in a new tab with the forecast retained.
- Coordinator's independent WebKit checks at the same widths found zero page overflow and zero runtime errors. The highlight section stayed at x=96 and widths 267/197 on the two narrow screens while tracks moved 613/683 pixels. Settings links, dismissal, Red Mode, and focus preserved the layout.
- Sticky-header lower-boundary verification used a temporary tall-footer fixture, restored afterward. Instant scrolling measured header top 2 pixels within the table and bottom -99.97 pixels after its end. The first measurement was invalidated by smooth-scroll animation and corrected in the fixture, with no application change.
- Browser captures are local verification artifacts in the OS temporary directory, prefixed cns-events-final and cns-events-webkit. Production assets are unchanged except for compiled source outputs.

## Remaining Limits and Delivery

Meteor coverage is selected, not exhaustive, and expires at 2028-01-01 UTC until reviewed data is added. Rounded near-peak radiants do not model seasonal drift, and short events can fall between calculation samples. Weather, moonlight, local obstructions, and framing still affect actual viewing. Physical iPhone and Vespera operation were not tested. The app links to Singularity guidance and does not control the telescope.

## Publication Receipt

- Application source: `b61e38cff20bd9850276a89800bda4659491eabb`, committed and pushed to origin/main and the existing Sites source repository. The final staged whitespace check passed after removing one extra trailing blank line from the meteor catalogue.
- The supported Sites helper packaged the verified client/Worker build for that exact source. Archive SHA-256: `6850946ad6e33c061bdf476fb624804fcae6ea340d163d5002d58e420b5d310b`.
- Sites version 46: `appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_3fd819a419388191886156a1278685f5`.
- Deployment `appgdep_6b14391e579c819195f6a3e5d4a93fbe` reached `succeeded` at December 5, 2026, 16:17:40 UTC. Existing public URLs remain [Clear Night Sky](https://clearnightsky.ailabs.com/) and the [platform URL](https://clearnightsky.lancel2.chatgpt.site).
- Hosted Chromium checks at 1440, 390, and 320 pixels loaded actual Middleton weather and the new highlights. Fixed date/frame/highlight geometry, sliding weather lanes, Settings dismissal, Red Mode, keyboard focus, and safe new-tab attributes passed with zero document overflow or runtime errors.
- Live app and Settings version both matched `2026.12.05.101006`; the served module matched `/assets/index-Bwh5v2bW.js`. Clicking the Andromeda source opened the actual NASA Messier 31 page in a separate tab and retained the forecast tab. Desktop and 390-pixel captures were visually inspected against the approved forecast design.
- Hosted screenshots are local temporary artifacts prefixed `cns-events-live`. Version 45 identifiers in release.md remain the rollback reference. No rollback or physical-device/telescope test was claimed.

All agreed implementation, research, review, check-in, publication, and hosted verification work is complete. This receipt is documentation only and does not require another application publication.
