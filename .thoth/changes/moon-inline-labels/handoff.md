# Inline Moon Events

Lance requested rise/set times inside the horizon text, for example Below Horizon (Rise 5:10 AM), and removal of the extra vertical gap. Designer /root/designer changed only ForecastTable.tsx/css: upcoming rise labels attach to the below-horizon segment ending at that event; upcoming set labels attach to the above-horizon segment. Events outside the displayed dark interval remain omitted. Segment geometry is unchanged. Floating markers and the extra20px Moon margin are removed. Full labels remain available through accessible names and hover descriptions.

QA /root/qa updates the existing Moon tests and runs relevant checks. Coordinator inspected the supplied production screenshot and current owning sources. Primary browser validation is blocked by CUA kernel-assets initialization failure, including after reset. This is a tool failure, not an observed application failure. No visual acceptance or publication is claimed yet.

QA passed lint, type checking, all 184 tests across 12 files, production build, and diff checks under Node 24.22.3. Existing tests verify inline rise/set text, unchanged segment geometry, and omission of events outside the displayed interval. QA has no CUA entry point, so it could not supply the missing browser check. Source is committed and pushed; publication remains pending the required real-browser comparison. No application logic or forecast calculation changed.

## Continuous Forecast Stack

Lance requested removing all gaps between the five metric bars and rounding only the stack's outside corners. Designer /root/designer made a CSS-only change: lane and bar heights both measure 26px; Cloud has the two rounded top corners, Moon has the two rounded bottom corners, and all internal corners are square. The first-lane selector excludes the optional DST time-axis row. Night-card separation, pinned icons, and inline Moon event labels remain unchanged.

Coordinator retried the browser tool, which still fails during kernel-asset initialization before opening a page. Visual verification and publication of both the inline Moon labels and continuous-stack change remain pending. QA /root/qa is checking the CSS and production build; no browser result is implied by those checks.

QA confirmed the 26px contiguous stack and DST-safe corner selection in source. Lint, TypeScript/client/Worker build, and diff checks passed under Node 24.22.3. No additional tests were introduced for the CSS-only change. Browser acceptance remains unverified, and publication remains pending.

## Remove Repeated Dark Hours

Lance requested removing the repeated Dark time range from each day card because timing is already in the top bar. Coordinator removed that paragraph for normal nights while preserving No Astronomical Night, Dark Hours Unavailable, remaining-time notices, and recommendations. Shared timing and bar geometry are unchanged.

QA /root/qa reviewed the scoped source change and identified a weak existing-test assertion; Coordinator corrected it to detect the removed Dark-plus-time text. All 11 ForecastTable tests pass. Lint and the production client/Worker build passed. The existing CUA initialization failure still leaves desktop/narrow visual acceptance and publication pending.

## Remove Per-Night Best and Good Recommendations

Lance requested removing Best and Good from day rows because the colored bars communicate conditions. Coordinator removed the badge-and-time recommendation line, unused table prop, and associated CSS. The header recommendation and forecast calculations remain unchanged. The selected reference remains the existing night-card table.

QA /root/qa reviewed the source and identified existing App assertions that needed to follow the removal. Coordinator updated those assertions; all 184 tests across 12 files, lint, and the production client/Worker build passed. CUA was retried and again failed to initialize kernel assets, so desktop/narrow visual comparison and publication remain pending.

## Remove Forecast Guidance Text

Lance requested removing the cloud/precip explanation, astronomical-hours/Moon explanation, and horizontal-scroll instruction. Coordinator removed the footer and duplicate mobile hint, their unused CSS, and updated the existing hint assertion. QA /root/qa found no unintended changes: keyboard focus, the accessible scroll-region description, horizontal overflow, and forecast data remain intact. The existing night-card table is the reference.

All 11 ForecastTable tests, lint, production client/Worker build, and diff checks passed. The browser-tool initialization failure recorded above still leaves visual comparison and publication pending.

## Remove Clear Saved Locations

Lance removed the need for the bulk clear action in the footer. The footer keeps Add to Home Screen, and users can manage individual favorites from the location bar. QA /root/qa confirmed the scope and persistent location coverage. Lint, all 184 tests, and the production build passed.

Coordinator compared the public version 15 reference with the local build in Chrome at 1440 and 390 pixels. Both loaded live Middleton forecasts. The local build had no bulk clear button, repeated dark-hour ranges, Best or Good badges in day cards, or forecast guidance. The five bars touched with only the four outer corners rounded, rise times appeared inside the Moon bar, and the narrow table scrolled without widening the page. Removing and re-adding the test favorite worked in the local browser.

## Publication

On December 4, Sites published version 16 for source d5e22977dfec689dfc84b6766fb31d77263a4286. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_fdc1cb95495c8191adbe6f6321d4a19e. Deployment appgdep_6b134e6fe1188191941d80e599a1e27e succeeded. After the update reached the public domains, Chrome verified a live Middleton forecast on clearnightsky.ailabs.com at 1440 and 390 pixels, including the simplified footer and individual favorite controls. This release resolves the pending verification and publication for the preceding changes in this handoff.

## Remove Per-Night Viewing Notes

Lance requested dropping the Darker Hours and Less-Clear Alternative notes from the day cards. The same row-level alternative block also rendered Shorter Clear Window, so removing it covers both alternative types and their times. The top recommendation still shows darker hours or an alternative when applicable.

QA /root/qa reviewed the scoped change and identified an existing after-midnight assertion to move to the top recommendation. Lint, all 185 tests, and the production build passed. Coordinator compared the public version 17 night cards with the local Middleton forecast in Chrome at 1440 and 390 pixels. The former five notes were absent from the local cards. All seven dates and 35 tracks remained, the header still showed Darker Hours, and the narrow table scrolled without widening the page.

Sites version 18 published source 01267bdb94e2a92181f414a55ff0a4ce82043de5. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_3eb0539285288191a9c5515af449f06f. Deployment appgdep_6b135058d1f08191b4448052dda3c604 succeeded. The hosted Chrome check at 1440 and 390 pixels confirmed the simplified Middleton day cards and the darker-hours note in the top recommendation.

## Stack Weekday and Date

Lance requested showing the weekday above the month and date to free horizontal space. The Moon phase stays beside the date, and article and track names still speak the complete date in the observing location's time zone. Designer /root/designer reviewed the narrower sticky column. QA /root/qa reviewed the formatting, accessible names, and offsets.

Coordinator compared the local Middleton forecast with version 18 in Chrome at 1440, 390, and 320 pixels. The pinned column shrank from 174 to 146 pixels on desktop and from 118 to 106 on phones. May 30, Sep 30, and Nov 30 fit without wrapping. The date and metric columns stayed aligned after scrolling the phone table. Lint, all 185 tests, and the production build passed.

Sites version 19 published source 6972cab9fc0f29c24ed462f9436fb62c9d33696c. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_51b26afca888819195cbc3e4fab98c2e. Deployment appgdep_6b1351241eb881918a7348e60ed91d2b succeeded. The public Middleton forecast passed the same Chrome checks at 1440, 390, and 320 pixels.

## Move Date Above the Moon

Lance requested moving the two-line date above the Moon phase. The date and Moon now share a centered vertical layout. QA /root/qa reviewed the source. Lint, 185 tests, and the production build passed. Coordinator compared public version 19 with the local Middleton forecast in Chrome at 1440, 390, and 320 pixels. The date was centered above the Moon at all three widths, and the pinned columns stayed aligned after scrolling on phones.

Sites version 20 published source d6eb04d3806a59355967a5cbef0ed4963623e321. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_99cd11c0f02c81919e53137310a15599. Deployment appgdep_6b1353a70a888191a30f1ce8e9e1305b succeeded. The public Middleton forecast passed the same Chrome checks at 1440, 390, and 320 pixels.

## Tighten the Date Column

Lance requested fitting the date column to the stacked date and Moon while keeping the forecast spacing consistent. The header and all date cells share widths of 84 pixels on desktop and 68 pixels on phones. The header is centered and long status text can wrap.

Designer /root/designer reviewed the proposed widths and status wrapping. Coordinator compared version 20 with the updated Middleton forecast in Chrome at 1440, 390, and 320 pixels. The date column reclaimed 62 pixels on desktop and 38 on phones. Wide dates and a long status fit, and the date, metric, and header columns stayed aligned after horizontal scrolling. The comparison measured the same 160-pixel height for regular cards, 10-pixel gaps, 26-pixel lanes, and metric widths before and after. Lint, 185 tests, and the production build passed.

Sites version 21 published source 912bad7c31a532d0b6f2d9bb0ef25aecc941ad52. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_6731f2d6651881919483bc91e4b56c4d. Deployment appgdep_6b1354b7a8648191839321ca9ebda28c succeeded. Chrome confirmed the public Middleton forecast widths, card spacing, and sticky alignment at 1440, 390, and 320 pixels.
