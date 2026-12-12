# Design

Owner: Designer.

## Current Guidance and Historical Evidence

Read [Selected Forecast Table Direction](#selected-forecast-table-direction), [Forecast Presentation](#forecast-presentation), the current control sections, and the astronomy-highlight sections for the implemented design. Moonlit Horizon supplies the palette and decorative artwork; the authorized five-track refinement supersedes its original large hero, separate Other Good Nights panel, and expandable hourly rows. The [five-track handoff](.thoth/changes/forecast-table-concepts/handoff.md#authorized-implementation-december-3) and [green-window handoff](.thoth/changes/settings-green-windows/handoff.md) record those decisions.

Earlier concept and verification notes below retain provenance. Their sample values, pending states, layouts, and test observations apply to the named historical revision; they do not override a later approved refinement or prove present runtime health. Existing heading anchors remain available for historical links. Record new run details in the task handoff and update the controlling guidance when a design decision changes.

## Selected Forecast Table Direction

Lance selected [concept 4, Night Cards](docs/design/forecast-table-concepts/04-night-cards.png), as the forecast-table refinement base. Keep each observing night in its own rounded, oval-outline card. Give the day/date and hourly header strip the same outline and rounded treatment. Each cloud-percentage, temperature, and wind lane forms a continuous bar: only the outer left and right ends curve, while internal segment boundaries stay square and flush. Preserve independently merged adjacent equal values, the leading Moon/day/date, astronomical-night boundaries, and mobile horizontal scrolling.

Remove the visible "Seven-Night Forecast" heading from desktop and mobile previews; the follow-up concerns the heading and does not change the forecast horizon.

Lance prefers the original Night Cards concept's subtle outlines over the bright white borders in the first combined refinement. Use thin, muted slate-gray outlines on night cards and the matching time header. Preserve the selected shapes, compact header, and end-only bar rounding; soften border contrast rather than restoring superseded layout details.

Lance approved adding Precip and Moon tracks to the design preview. The five aligned lanes are Cloud, Temp, Wind, Precip, and Moon. Precip shows precipitation probability, including snow, with adjacent equal percentages merged and a muted blue treatment. Moon uses a subdued silver/dark timeline for Above Horizon and Below Horizon, with rise/set labels at transitions that fall inside astronomical night. Events outside the displayed window must not appear as in-window transitions. Keep the phase beside the day/date. The implementation supplies precipitation from NWS and an independent calculated Moon horizon timeline. The concept values remain illustrative.

Lance then selected the top layout from [concept 5, Observatory Ledger](docs/design/forecast-table-concepts/05-observatory-ledger.png): a compact starry mountain strip with brand, location, and Best Time to Stargaze together on desktop; on mobile, a brand row, location below, and a full-width recommendation card. Combine this header with the refined Night Cards table. This expressly revises the previously preserved large hero layout for the concept. The existing production icon remains the approved artwork; incidental generated glyphs are not a separate icon selection.

Lance authorized implementation on December 3. The compact header and five-track Night Cards replace the earlier large forecast hero and expandable hourly cells. Retain location functionality, recommendation information, and all seven forecast nights.

The header now uses the same order at every width. The Clear Night Sky logo and title sit at the upper left, and the circular Red Mode button sits at the upper right. The location bar and Best Time to Stargaze card form a centered stack below. In the normal loaded forecast, a 15px gap separates the card from the time bar. The existing Moonlit Horizon artwork fills the page behind the header and forecast, with the existing Red Mode tint. The outer header frame is removed. The location and recommendation controls keep their own surfaces and outlines.

Lance subsequently requested a continuous five-bar stack with no vertical gaps. Only Cloud's top corners and Moon's bottom corners curve; all interior corners are square. This supersedes the earlier separate pill rounding for each lane. Moon rise/set labels sit inline with the corresponding horizon state, such as Below Horizon (Rise 5:10 AM), without a separate marker row. Chrome verification at 1440 and 390 pixels confirmed this layout in Sites version 16.

The pinned date column centers the weekday, month and day, and Moon phase on three lines, with the Moon below the date. The date and Moon have 84 pixels on desktop and 68 pixels at phone widths. A 15-pixel strip beside them shows the color of the lowest available cloud cover during astronomical darkness. The strip uses the hourly cloud palette, including gray hatching when cloud data is unavailable. The time header stays at the top of the viewport while the forecast rows scroll. Its hour labels move sideways with the forecast tracks, and the header scrolls away at the end of the forecast. Each row and the time bar keep a rounded outline at the visible width as the content moves behind it.

## Five-Track Implementation Verification

Coordinator compared the live production page with the selected five-track composite, then checked the implemented page at 1440, 390, and 320 pixels in the in-app browser. The compact header retains the approved brand and location controls. Night cards retain subtle outlines, continuous bars with rounded outer ends, Moon phases, and recommendation context. The date and Moon stay pinned while the metric icons and shared timeline scroll horizontally together. Desktop and narrow normal/red layouts were inspected; document width matched viewport width at both narrow sizes.

A temporary local browser fixture verified No Good Nights Forecast and the less-clear alternative at 390 and 320 pixels without page overflow. The fixture was removed by reload and the live NWS response restored. Exact endpoint labels were checked after scrolling to dawn. Each track spans the full astronomical dark interval, even after the night has started. A gray hatch marks unavailable data for each metric. DST nights receive their own clock labels when they differ from the common elapsed-time axis. Small partial-hour segments may abbreviate visible text; full values and time ranges remain in accessible labels and hover descriptions.

Designer supplied the component and source review through a separate child agent; its browser surface was unavailable. Coordinator performed the browser checks. Physical phone behavior remains untested.

## Reference Language

Use the mobile React app's location search and forecast page as the closest web reference, with the original Vite forecast grid for detailed night rows and cloud-cover legend. The desktop app is a secondary reference for the dark palette and dense forecast presentation. See [References](REFERENCES.md).

Observed source patterns include a deep navy background (#0a0e1a in the mobile and desktop sources), slate text and borders, a centered content area, compact location controls, clear loading and retry states, and night rows with hourly cells. The original web source uses green, yellow, orange, and red cloud-cover bands. The mobile reference was inspected in Chrome at narrow and desktop widths using an isolated local build. The original web reference was inspected from an isolated copy of its existing build; forecast retrieval failed there, so its loaded grid remains a source reference. Evidence is recorded in the [design review](.thoth/changes/forecast-plan/design-review.md).

## Forecast Presentation

On November 30, 2026, Lance chose to lead with a "Best Time to Stargaze" recommendation and show the seven-night forecast grid underneath. Use this order for the forecast view while retaining the reference styling and state behavior.

The current hierarchy is the compact "Best Time to Stargaze" recommendation card, a collapsed disclosure for highlights shared by all displayed nights when applicable, and seven always-visible five-track Night Cards. The table displays full astronomical nights, including after midnight; recommendations use remaining time. This replaces the initial large hero, separate Other Good Nights panel, and inline hourly expansion. Clear bright-moon nights remain eligible; Moon information is planning context.

Use green for 0% through 10% cloud cover and keep the broader cloud bands and percentages visible in the table. The Best Time card lists the best continuous green window per qualifying night in order of average cloud cover. A dark-green dot leads each window in the regular theme. Show the night’s Moon illumination beside the recommendation and in regular-weight text beneath its phase icon.

Recommended windows require at least two continuous hours. Missing required data breaks continuity. Rank by average cloud cover, then longer duration, then earlier start, as specified in [Recommendation Rules](ARCHITECTURE.md#recommendation-rules). The [original defaults](.thoth/changes/forecast-plan/plan.md#recommendation-defaults) retain historical rationale; the later green-window refinement controls current selection.

Provide Open-Meteo city/state and ZIP lookup plus "Use My Location", with no manual coordinate fields. A single search match or resolved device location loads directly; multiple matches require selection. Remember the selected mode and support multiple on-device favorites without an account. Geolocation permission denial or failure must leave place-name lookup available. [API](API.md#geocoding-and-astronomy) retains provider constraints and verification limits.

Offer a regular dark-sky theme and a red-light night mode. Keep both modes readable and preserve the same hierarchy, controls, and state meaning; do not claim a physiological benefit without evidence.

Make moon conditions, darkness boundaries, location, local time zone, available forecast horizon, and update age understandable. Highlight favorable hours without implying guaranteed observing quality.

When the forecast has nighttime coverage but no green window qualifies, use "No Excellent Viewing Windows This Week." Distinguish that state from unavailable data, provider errors, and no astronomical darkness.

## Approved Visual Direction

This section records the December 1 concept selection. Its palette, artwork, and red-light treatment remain approved; its large hero, Other Good Nights panel, and expandable-row layout are historical and replaced by [Selected Forecast Table Direction](#selected-forecast-table-direction). The later astronomy-highlight work supersedes the concept's original deferral of that feature.

On December 1, 2026, Lance selected concept 5, **Moonlit Horizon**, from the eight delivered phone-first concepts. The [selected concept](docs/design/moonlit-horizon-concept.png) showed a prominent starry mountain landscape, cool silver typography, dark slate forecast surfaces, expandable night rows, and a red-light mode. Its original recommendation/Other Good Nights hierarchy records the concept stage; current layout follows the five-track refinement above. The landscape remains decorative.

The concept's sample dates, viewing windows, weather values, and astronomy details are illustrative, not binding forecast logic or verified astronomical results. Preserve the confirmed product requirements when translating the image into components. The seven other concepts remain historical exploration, not competing specifications. "What's Visible Tonight" was deferred at that concept stage and subsequently implemented through the astronomy-highlight work.

Concept selection approves visual direction only. It does not authorize application implementation or establish browser, accessibility, or functional acceptance.

## Acceptance

Before implementation, run or open the reference web page and inspect it at desktop and narrow widths. Reuse matching controls, spacing, typography, and state behavior. Preserve usable touch targets, keyboard navigation, focus visibility, contrast, and readable horizontal grid scrolling. Verify at representative desktop and narrow widths, including 320px where feasible. Record the compared page and screenshots or observations.

Current acceptance uses the silver/slate Moonlit Horizon language, compact controls, Best Time recommendations, and the five-track Night Cards described above. The initial open hero, separate Other Good Nights card, and expandable hourly cells are no longer acceptance requirements. Keep the generated landscape decorative; it does not depict the selected location or actual astronomical conditions. Do not insert the concept's illustrative full Moon as a forecast fact. Use [Testing](TESTING.md#acceptance-criteria) and the current task's criteria for actual checks.

## Reference Fidelity Review

On December 1, 2026, Designer compared the revised local application at `http://127.0.0.1:5174/` with the [approved concept](docs/design/moonlit-horizon-concept.png). Chrome checks covered 320px, 390px, and 1440px viewports, including the loaded Madison forecast, expanded hourly cells, and red mode at 320px. Document scroll width matched client width at 305px, 375px, and 1425px respectively; the difference from the requested viewport is the browser scrollbar. Hourly cells scroll inside their own region.

The revision uses the [generated landscape](public/moonlit-horizon.png), larger silver typography, slate gradient controls, a separate favorite star, compact condition labels, and hourly weather cells before supporting explanations. Cloud-condition labels summarize available nighttime intervals by duration. After-midnight recommendations retain their actual calendar date, and incomplete forecast details remain available when a row is expanded.

The inspected live Madison forecast had one qualifying night, so Other Good Nights and the blue Good panel were verified in source rather than observed with that live data. The app retains search submission, Use My Location, timezone notes, explanatory text, and provider attribution that the concept omits. These additions support the confirmed product requirements. This review is visual evidence, not a claim that every functional state or physical device was tested.


## Brand and Icon Exploration

The visible brand is **Clear Night Sky**. Keep forecast copy compact: dates, viewing windows, condition labels, and useful warnings take priority over repeated explanations. Lance's latest direction supersedes the earlier visible time-zone, tutorial, and legend additions described in the historical review above. The detailed criteria remain documented in project guides rather than repeated in the app. Show the calculated Moon phase beside weather icons as separate information; cloud icons must not imply a fixed phase.

Eight generated icon families are available in the [selection gallery](docs/design/icon-concepts/index.html), with [source prompts and review notes](docs/design/icon-concepts/README.md). Each sheet includes an app icon and the same ten conditions: Clear, Mostly Clear, Partly Cloudy, Mostly Cloudy, Overcast, Rain, Snow, Thunderstorm, Fog, and Unknown. Clear uses small stars against a faded dark background. Every sheet includes a red-mode treatment. Lance subsequently selected app icon 2 and weather style 8, with the Clear-star modification described below. The other directions remain historical alternatives; production exports are not yet installed. Rain, snow, thunderstorms, and fog are design candidates, not evidence that current forecast data supports those condition classifications.

Lance's follow-up keeps the calculated phase in each night's header only. Hourly cells show weather without repeating the phase. This supersedes the initial nightly-and-hourly placement.

Designer inspected the published Moonlit Horizon page at `https://clearnightsky.ailabs.com/` with the loaded Madison forecast before generating the icon families. The dark navy background, silver controls, and mountain scene remain the surrounding design language. All eight generated sheets were visually inspected for the ten labels, distinct condition shapes, app icon, red adaptation, and absence of fixed Moon or Sun symbols. Tiny previews are illustrative; production exports still need exact-size browser checks after selection.

TagTeam's local `README.md` under `D:/Dev/AI/Kanban/tagteam` documents preserving original brand artwork, a cropped high-resolution About image, and a compact navigation derivative. Designer inspected `design/brand/tagteam-logo-original.png` there. That original-to-approved-export workflow informs this exploration. The source does not establish TagTeam's original selection count. Its separate tag-icon workflow uses compact outline glyphs; it is not the app-brand artwork. No TagTeam artwork is copied into Clear Night Sky.


## Selected Icon Combination and Fog Alternatives

Lance selected **app icon 2, Soft Starlight**, and **weather family 8, Polar Glow**. Use the [selected comparison](docs/design/icon-concepts/selected-2-and-8-comparison.png) to preserve the combination. Clear keeps Polar Glow styling but uses option 2's arrangement: three principal stars, largest at upper right, medium at lower center, small at left middle, plus faint scattered points. Retain the faded navy background and blue glow. Keep the other approved weather artwork unchanged.

The earlier Polar Glow fog symbol, a stack of luminous horizontal bars, was rejected. Eight fog alternatives appear in the [fog gallery](docs/design/fog-concepts/index.html), with [prompts and review notes](docs/design/fog-concepts/README.md). Lance selected **fog option 8, Misty Pines**, shown in the [selected fog artwork](docs/design/fog-concepts/08-misty-pines.png). The generated sheets are design previews; exact-size production exports and browser checks remain necessary after selection. The weather family and fog selections remain fixed while the app icon is refined below.


## Tree-Focused App Icon Refinement

Lance asked to refine the Soft Starlight app icon with more trees and less mountain scenery. Eight [tree-focused variations](docs/design/app-icon-tree-concepts/index.html) preserve its navy rounded square, silver-blue shading, and glowing stars. [Prompts and review notes](docs/design/app-icon-tree-concepts/README.md) accompany the images. Lance chose tree concept 4, Forest Horizon, as the next refinement base. At this stage the final variation was pending; the later catalog-corrected Silver Treeline selection below resolved that exploration.

All eight images were individually generated and visually inspected. Their compositions range from a simple three-pine foreground to a canopy framing the sky. None contains text inside the icon, a fixed Moon, a Sun, or mountain peaks. Weather family 8 with the modified Clear stars and fog 8, Misty Pines, remain selected. These are artwork previews only; production sizing and actual browser icon checks follow selection.


## Forest Horizon Refinements

Eight [Forest Horizon variations](docs/design/forest-horizon-variations/index.html) refine [tree concept 4](docs/design/app-icon-tree-concepts/04-forest-horizon.png), retaining its broad starry sky, low layered pines, navy rounded square, and silver-blue shading. The [review notes and prompts](docs/design/forest-horizon-variations/README.md) distinguish changes to tree density, depth, edge light, and star placement. All eight images were generated separately and inspected. Lance subsequently selected variation 5, Silver Treeline, as the base for the refinement below; no production asset had been installed at that refinement checkpoint.

Weather family 8, its modified Clear-star arrangement, and fog 8, Misty Pines, remain selected and unchanged. The new images are app-icon refinements only.


## Silver Treeline and Big Dipper Refinement

Lance selected **Forest Horizon variation 5, Silver Treeline**, then requested trees about twice as large and stars arranged as the Big Dipper. The [revised concept](docs/design/silver-treeline-refinement/silver-treeline-big-dipper.png) retains the navy rounded square and silver-blue treatment, with foreground pines extending roughly to the midpoint and seven principal stars forming a four-star bowl and bent three-star handle. [Source, prompt, and inspection notes](docs/design/silver-treeline-refinement/README.md) accompany the image. The generated rendition was superseded by the catalog-corrected version below.

Weather style 8 with modified Clear stars and fog 8, Misty Pines, remain selected and unchanged. The Big Dipper in the brand artwork is decorative, not a live sky-position forecast.

## Catalog-Corrected Brand Stars

Lance explicitly requested deterministic placement from actual star coordinates while keeping the trees and remaining icon unchanged. The [catalog-corrected icon](docs/design/silver-treeline-refinement/silver-treeline-catalog-corrected.png) supersedes the generated star placement as the approved production source. Seven sourced SIMBAD ICRS J2000 positions use a gnomonic projection, a single rotation, and uniform scale. [Reproduction and pixel evidence](docs/design/silver-treeline-refinement/README.md#catalog-based-star-correction) record the transformation and local edits. No pixels outside the old/new star masks changed, and the complete forest region is pixel-identical to the source. The weather and fog selections remain unchanged. Lance approved installing this corrected brand and the selected weather family.

## Installed Icon Artwork

The approved catalog-corrected Silver Treeline icon is exported at 32, 96, 180, 192, and 512 pixels under `public/icons`. A square crop followed by uniform scaling preserves the seven-star geometry. The Big Dipper remains decorative brand art, not a live forecast.

Weather icons use the right-hand Polar Glow family in the [approved comparison](docs/design/icon-concepts/selected-2-and-8-comparison.png), including the modified three-star Clear arrangement. Fog uses [Misty Pines](docs/design/fog-concepts/08-misty-pines.png). Deterministic crops remove labels; a soft alpha extraction removes the presentation background without redrawing the artwork. The ten 96-pixel WebP exports total less than 40 KB. [Export provenance](docs/design/production-icon-exports.md) records the crop and extraction parameters.

`WeatherIcon` maps valid cloud cover to Clear (0–10%), Mostly Clear (over 10–25%), Partly Cloudy (over 25–50%), Mostly Cloudy (over 50–85%), and Overcast (over 85–100%). Missing or invalid cover uses Unknown. Rain, Snow, Thunderstorm, and Fog are available only through an explicit condition; cloud cover never infers those phenomena. Forecast images are decorative beside existing text; standalone usage can supply a condition label. Red Mode applies the existing red palette through a CSS filter.

I compared the integrated local app with the production page at https://clearnightsky.ailabs.com/ at 320, 390, and 1440 pixels. Brand, nightly weather, separate Moon phase, and expanded hourly icons rendered correctly. The 320-pixel page had no horizontal overflow, and all loaded weather images decoded at 96 pixels. Desktop Red Mode recolored both brand and weather artwork. All ten exports were also inspected together on the slate card background. Precipitation and Fog assets are preserved for explicit future data support; this release continues to forecast cloud cover only.

## Phone Nightly Row Layout

Historical December 1 layout and verification: the five-track refinement supersedes these expandable-row dimensions and arrangement.

At phone widths through 600 pixels, each nightly row places a 48-pixel weather image and 36-pixel Moon phase together on the left, spanning the full text block. The date and Best/Good badge sit to their right; the weather condition always appears beneath the date, including good nights. Good-night viewing windows remain below the condition and wrap when needed. Desktop keeps its compact horizontal layout. Forecast logic and hourly Moon behavior are unchanged.

I inspected the current production rows at https://clearnightsky.ailabs.com/ before this adjustment, then compared local rendering at 320, 390, and 1440 pixels, including Red Mode and expanded hourly content. No label overlap or page overflow was observed; at 320 pixels the page width measured 305 pixels, and the weather/Moon images measured 48/36 pixels. Long viewing windows wrap naturally on the smallest layout. The viewport and normal display were restored after review.

## Time-Only Viewing Windows

Lance requested removing repeated calendar dates from viewing ranges. Display only start and end times, including windows crossing midnight; retain the observing-night date in its heading. This supersedes the earlier compact overnight date annotations and separate next-day date beneath the hero time.

## Compact Location Bar

The location panel uses one 46-pixel row: icon mode selectors for Use My Location, Search Locations, and Favorite Locations; a flexible location name or search input; and a persistent favorite toggle at the right. Search submission stays inside the same row. Results, favorites, and errors appear below it. Mode buttons expose labels and pressed state; the favorite toggle is disabled until a location is selected.

Fresh and restored geolocation mode request the device location automatically. Saved Search/Favorites modes restore their recent location. Entering Search clears the active forecast and query and focuses the input. A single result selects automatically; multiple results remain a chooser. Favorites selection closes its chooser. Mode/query preferences persist on the device. Request cancellation and attempt tokens prevent superseded searches, GPS callbacks, and forecasts from replacing newer choices.

I inspected the production location controls before implementation and checked the new local bar at 320, 390, and 1440 pixels. The 320-pixel page measured 305 pixels wide, with the main bar remaining one 46-pixel row. I exercised a ZIP search that selected Madison automatically, a Springfield search with multiple choices, saving a favorite, opening and selecting it, clearing into Search, and the red display. Red Mode recolors selected modes and the saved star. Viewport and regular display were restored. Automated race and persistence checks are maintained separately by QA.

## Add to Home Screen

The header toolbar puts Add to Home Screen and Settings to the left of Red Mode. Settings opens a modal with rounded cards for installation, the time zones, forecast sources and timestamps, and project details. Press Escape to close it and return focus to the toolbar. The centered footer credits Lance Larsen and links to his website.

The header icon and labeled Settings action share the same installation prompt. Both hide when the app is installed. A retained browser installation event is consumed by one explicit click. When the browser provides no prompt, Settings shows a dismissible platform guide. On iPhone and iPad, use Share, Add to Home Screen, and Add.

The implementation follows the existing production footer action styling inspected at https://clearnightsky.ailabs.com/. I observed the new local footer action at desktop and narrow widths. Chrome automation did not produce a visible inline guide or verifiable native prompt after activation, but the Coordinator independently verified the inline guide opening, dismiss-focus return, and 390-pixel regular/red and 1440-pixel desktop layouts in the in-app browser. Component tests cover prompt lifecycle, fallback guidance, installed-state hiding, and listener cleanup; those tests do not establish physical iPhone installation behavior.

Primary behavior references: [MDN Before Install Prompt](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event), [Apple Home Screen App Guidance](https://support.apple.com/en-az/guide/iphone/iphea86e5236/26/ios/26), and [Chrome on iPhone](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DiOS&hl=en).

## Lunar Surface and Mostly Clear Refinement

The nightly Moon now uses a natural silver-gray lunar surface illustration, clipped by the existing calculated illumination path. Waxing and waning change the phase mask only; the surface does not mirror. A faint dark side keeps the disk readable. The texture is illustrative, not a live lunar photograph or a geographic surface map. Phase names, illumination percentages, accessibility labels, and the absence of hourly Moon icons remain unchanged. Red Mode recolors the surface with the existing warm night palette.

Mostly Clear now has small stars spread around the corners and a small low cloud, preserving the approved Polar Glow treatment and transparency. The optimized exports are `public/icons/moon-surface.webp` (256 pixels, 19,028 bytes) and `public/icons/weather/mostly-clear.webp` (96 pixels, 2,652 bytes).

The lunar generation prompt requested an orthographic, north-up, evenly illuminated full lunar disk with irregular maria, pale cratered highlands, fine regolith and subtle Tycho rays, neutral silver gray, transparent exterior, and no terminator, stars, text, frame, or glow. Source: `C:/Users/lance/.codex/generated_images/01a23312-bc0c-7e71-b584-37982e23ef0c/exec-71400101-cfc7-4dbd-82d8-67db80b17cfa.png`. The weather edit requested seven or eight small corner stars, three principal glints, and a small low cloud in the existing silver-blue style. Source: the same generated-image folder, `exec-4a77d022-4212-46e3-82db-58818bdee082.png`.

Designer compared the published forecast at `https://clearnightsky.ailabs.com/` with local Chromium rendering at 390 and 1440 pixels in regular and Red Mode. A private review fixture displayed all eight phase families at 20, 36, and 96 pixels; Coordinator independently inspected the realistic surface. The expanded forecast showed starrier Mostly Clear icons at their actual hourly size. Physical-device rendering remains unverified.

## Single Row Forecast at Every Width

Historical December 2 layout and verification: the subsequent five-track Night Cards replace these disclosure rows. Preserve this evidence without restoring the old chevron, badges, or sizing rules.

The user's selected desktop arrangement now applies on phones too: weather and Moon icons, date with an inline Best or Good badge, a right-aligned condition for ordinary nights or viewing range for good nights, then the disclosure chevron. The earlier phone-only stacked arrangement is superseded. Dates and time ranges remain complete, without ellipses; the whole row retains its existing expansion behavior.

Designer checked the published forecast as the reference and the updated local app at 320, 390, and 1440 pixels, including expanded hourly content and Red Mode at phone and desktop widths. A private stress fixture checked `Wed, Sep 30`, the Good badge, and `11:10 PM – 11:59 PM` together at 320 pixels with a scrollbar; the date and time boxes had a 3-pixel gap and no content overflow. To retain the selected arrangement at that narrow width, icons become 22 and 16 pixels, date and time text 11 pixels, and the badge 8 pixels; standard phone widths use larger icons and a 13-pixel date. Physical-device rendering remains unverified.

## Direct Hero-to-Forecast Flow

Historical removal decision: the Other Good Nights panel remains removed. The subsequent five-track refinement replaces the row badges and disclosure layout described in this verification note.

The separate Other Good Nights panel is removed at the user's request. Best Time to Stargaze now leads directly into the seven-night list; every qualifying night retains its Best or Good badge and viewing range there. Designer verified the resulting spacing in Chromium at 390 and 1440 pixels, with all seven rows and both badge types retained. This supersedes earlier guidance requiring a separate Other Good Nights card.

## Selected Forecast Lane Icons

Lance selected **Cloud 1, Temp 1, Wind 1, Precip 1, and Moon 2** from the [lane icon comparison](docs/design/lane-icon-concepts/selected-options.png). The first four use thin outlines: a closed cloud, bulb thermometer, three curling wind strokes, and a droplet. Moon 2 uses a filled crescent above a curved horizon with a downward arrow. It identifies the Moon rise/set lane; it does not report the current phase or imply that every displayed event is a set.

`ForecastLaneIcon` implements these selections as 24-pixel SVGs using `currentColor`. Only the five lane labels change. The pinned metric-column width, table geometry, data, and separate calculated Moon phase remain unchanged. Each icon has a descriptive accessible name and native hover title. The droplet identifies precipitation probability, including frozen precipitation; it does not predict rain specifically. The existing text note continues to explain precipitation chance.

The comparison image is retained as selection provenance. These compact vectors preserve its selected silhouettes without embedding the generated comparison raster in the application. Designer inspected the reference and checked source typing and lint; Coordinator owns the actual desktop, narrow, scrolling, and Red Mode browser comparison for this change.

## Nightly Astronomy Highlights

Show highlights only when the forecast includes some time in astronomical darkness with 0–10% cloud cover. Even a short green stretch counts. The two-hour minimum applies to weekly recommendations. If any night lacks green time, keep highlights on the eligible cards and omit Highlights Across All Days.

The pinned 15px cloud-color strip spans the complete card interior, including evening highlights, while the date and Moon remain aligned with the weather lanes; see the [full-height strip review](.thoth/changes/full-height-color-strip/design.md).

Date-specific highlights appear as a star-bulleted list beneath the night's Moon bar, inside its existing rounded card. The list stays in the visible right-hand section after the pinned date column while the hourly timeline moves sideways. Its text wraps without horizontal swiping. The existing card frame surrounds both the bar area and highlights; date, Moon, illumination, and cloud-summary strip remain beside the bars. Existing colors, bar spacing, and plain value text are preserved. Highlights shared by every forecast night follow the disclosure arrangement below.

Use the established Moonlit Horizon slate surface, subtle divider, silver text, and small decorative star SVGs. Titles link directly to their primary sources with contextual accessible names and a new-tab announcement. Keep descriptions brief, show local viewing windows, identify meteor showers as active and suitable for unaided-eye viewing, and retain useful Vespera II framing notes for deep-sky targets. Peak dates and uncertainty ranges preserve the source precision; minimum planet-pair separation includes its calculated time. Missing information remains unknown. The later [visibility-copy cleanup](.thoth/changes/visibility-copy/handoff.md) removes repeated unavailable-timing paragraphs and empty shared date rows while preserving activity, published peaks, valid windows, and low-radiant warnings. Normal empty nights receive no invented highlights.

Designer inspected the live production forecast before implementation and compared the local result in Chromium at 1440, 390, and 320 pixels, including horizontal extremes, keyboard navigation, Red Mode, and an actual NASA source-link opening. The list stayed fixed with no page or prose overflow. Coordinator separately verified WebKit at the same widths, including fixed date/frame/list positioning, moving tracks, Settings, Red Mode, and focus behavior. Physical iPhone behavior remains unverified. The [design review](.thoth/changes/nightly-highlights/design.md) records measurements, source behavior, and verification limits.

## Shared Astronomy Highlights

Highlights present across every forecast night move into Highlights Across All Days, a native disclosure directly beneath Best Time. It starts collapsed and matches the centered 600px slate card width. The summary contains a star, item count, and chevron with a 44px activation area and visible keyboard focus. Common descriptions and source links appear once; each observing day retains its own local windows, visibility, and changing close-pair information. Date-specific items and relevant unavailable notices remain with their nights.

Daily dates and times use two columns above 340px and stack at narrower widths. Opening the section never requires horizontal scrolling through prose. Closing it restores compact forecast cards without changing the pinned date columns, fixed outlines, or hourly scrolling. Source links keep their contextual names and new-tab announcement.

For shared deep-sky targets, the compact Date / Window / Best Near table supersedes that generic date/time arrangement. At 320px, date and best time share a line with the window and varying conditions below. A visible filled-dot Clear and outlined-dot Clear Sky Unconfirmed legend preserves weather uncertainty without repeating long labels. Common Moon notes appear once only when identical across every night and are scoped to all listed windows. Differing notes remain beside their dates. Meteor and planet-pair presentation remains unchanged. The [cleanup review](.thoth/changes/highlight-cleanup/design.md) records desktop and phone comparisons, keyboard/Red Mode checks, and a measured 47% reduction in the M42 block height at 390px.

Designer compared live production with the local implementation at 1440, 390, and 320 pixels in Chromium. Collapsed and expanded states had no page or daily-cell overflow. Enter and Space toggled the summary with focus retained; Red Mode remained readable. An actual shared-title click opened the correct NASA page in a new tab. At 320px, the date column stayed fixed while tracks moved 683px, and shared-only night cards measured 160px high after collapse. The [shared-highlight review](.thoth/changes/shared-highlights/design.md) records final responsive measurements and distinguishes real-fixture observations from source/test evidence. Physical iPhone behavior remains unverified.

## Bold Rim Telescope Refinement Base

Lance selected [reference concept 7, Bold Rim](docs/design/telescope-reference-concepts/07-bold-rim.png), as the base for further refinement. Preserve its compact telescope, close rear viewpoint, broad circular rim, left finder, and silver-blue/navy styling. His follow-up asks for a larger telescope placed lower to improve small-icon readability. Eight [larger and lower refinements](docs/design/telescope-bold-rim-refinements/README.md) include a comparison with the selected base at 32, 48, and 64 pixels. The final production variation remains unselected; existing deployed artwork is unchanged.

## Selected Telescope App Icon

Lance selected [left-offset concept 7, Farther Left](docs/design/telescope-left-offset-concepts/07-farther-left.png), as the production app icon on December 5, 2026. This selection supersedes the earlier Silver Treeline app artwork and the pending selection described above. Preserve the complete selected composition, including telescope proportions, star placement, and framing. Production exports uniformly resize the full square to 32, 96, 180, 192, and 512 pixels without cropping or redrawing. The [export record](docs/design/production-icon-exports.md) documents provenance and the `telescope-7` cache revision.

Designer inspected the existing live forecast page before replacement, then compared the local update in Chromium at 1440, 390, and 320 pixels in normal and Red Mode. The telescope remains recognizable in the established 40-pixel desktop and 28-pixel narrow header treatment. Existing responsive layout and Red Mode filtering are retained. Physical home-screen refresh behavior remains unverified; installed icons may update on the device's own schedule.
