# Sticky Forecast Time Header

Lance requested keeping the time bar visible while scrolling through the forecast. The header sticks at the top of the viewport within the forecast section. Scrolling horizontally from either the time bar or the rows keeps the hour labels aligned with the bars.

Designer /root/designer reviewed the behavior and QA /root/qa reviewed the source. Coordinator compared version 21 with the local Middleton forecast in Chrome at 1440, 390, and 320 pixels. The comparison confirmed the same initial header placement and gap, pinning at the middle and final rows, and release beyond the forecast. At both phone widths, keyboard scrolling in the rows and direct scrolling on the time bar kept both views aligned, including at the last hour. Lint, 185 tests, and the production build passed.

Sites version 22 published source a213c6858e80fd860ddf7d4f05e4dc9e226269fc. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_deccd215539881918e626713b2e49c2b. Deployment appgdep_6b13613c829481918664b876a05714ab succeeded. Chrome verified the live Middleton forecast at 1440, 390, and 320 pixels on the custom domain, including pinning, horizontal synchronization, and release past the last row.

## Transparent Space Around the Time Bar

Lance pointed to the narrow strip below the pinned time bar. Removing the wrapper background lets rows show through that strip and around the rounded edges. The time bar itself still has a solid fill. QA /root/qa reviewed the one-line CSS change. Coordinator compared the live version 23 Middleton forecast and the local build in Chrome at 1440 and 390 pixels, confirming the transparent gap, solid labels, and same 10-pixel spacing and pinned position. Lint and the production build passed.

Sites version 24 published source 1f2d7e2b13de1dc9346cc0c945a973eeb6c64ff0. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_8c53ba5843cc8191995c691ec1234f96. Deployment appgdep_6b136f3785f88191b77d1838814e7622 succeeded. Chrome confirmed transparent space below the solid time bar on the public Middleton forecast at 1440 and 390 pixels.

## Translucent Time Bar

Lance asked to make the time bar itself slightly transparent. The hour strip uses an 80% theme tint and a subtle blur with solid text. The pinned date and icon spacer stay solid so scrolled hour labels do not appear behind them. Browsers without the tint feature keep the solid theme surface.

Designer /root/designer reviewed the visual treatment. QA /root/qa flagged a CSS fallback issue, which Coordinator resolved with a feature check. Lint and the production build passed. Coordinator compared version 24 with the final local Middleton forecast in Chrome at 1440 and 390 pixels. Regular and Red Mode both retained pinning and alignment. The labels passed a 4.5:1 contrast check over representative bright bar colors and a white backdrop sample in both modes.

Sites version 25 published source da48e747fdcabfd2d0eb802580344a50b7552bdb. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_3be7e70c44b481919f57a19c30b6c12d. Deployment appgdep_6b137190cb6c819198b5cdf53d9cba80 succeeded. Chrome verified the effect and label readability at 1440 and 390 pixels in both themes on the live custom domain.

## Let Metric Icons Scroll

Lance requested pinning only the date and Moon when scrolling sideways. The metric icons and their header spacer now move with the forecast bars. The shared time bar keeps its vertical pinning and horizontal alignment.

QA /root/qa reviewed the CSS change. Lint, all 185 tests, and the production build passed. Coordinator compared version 25 with the local Middleton forecast in Chrome at 1440, 820, and 390 pixels. On both scrolling widths, a 110-pixel scroll moved the icons and spacer by 110 pixels while the date and Moon stayed at the left and the hours stayed aligned with the bars.

Sites version 26 published source 3bcda21b7d224193b28752f369340ffb4eacbd99. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_512b643a3620819199dc182878bc8dc2. Deployment appgdep_6b137489255881919cb138fb0cdff716 succeeded. Chrome verified the date/Moon pinning, moving metric icons, and hour alignment on the live Middleton forecast at 1440, 820, and 390 pixels.

## Start the Time Bar Above the Tracks

Lance asked to remove Day / Date from the time bar and shift the bar right. The rounded time bar now starts above the first data column with no header block above the date or metric icons. As the icons scroll away, the time bar moves with the tracks and clips at the pinned date edge.

QA /root/qa reviewed the width and scroll math. Lint, all 185 tests, and the production build passed. Coordinator compared version 26 and the updated Middleton forecast in Chrome at 1440, 820, 390, and 320 pixels. The time bar stayed pinned vertically, and both edges of its time axis matched the forecast tracks at the start and end of horizontal scrolling.

Sites version 27 published source 995eaf8e8a87370bc65fd2c194c05e817f40b02f. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_858bf5e8faf88191bae0b2ad2f18f6f5. Deployment appgdep_6b1376ac10788191aa8e1bf2bfdf4cc8 succeeded. Chrome verified the narrower time bar and matching track positions on the live Middleton forecast at 1440, 820, 390, and 320 pixels.

## Align the Time Bar With the Icon Column

Lance asked for the left edge of the time bar to line up with the icon column. The rounded bar now extends over that column while the first time label stays above the forecast data. No Day / Date label is shown.

QA /root/qa reviewed the two CSS padding changes. Lint and the production build passed. Coordinator compared version 27 with the local Middleton forecast at 1440, 820, 390, and 320 pixels. The time bar moved left by one icon-column width and aligned with the date divider. Both time-axis edges retained their exact track positions, including at the far end of horizontal scrolling.

Sites version 28 published source 3e9079fe8c22119dd67554f848cb8cd3e59022a4. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_0321bb166a4c8191b1936655a8befd6e. Deployment appgdep_6b1377d82ea08191bab9b34fe3352664 succeeded. Chrome confirmed the time-bar edge and aligned hours on the live Middleton forecast at 1440, 820, 390, and 320 pixels.

## Forecast Value Weight

Lance showed the forecast values with the 650 font-weight override disabled. Removing that declaration lets the hourly values inherit the regular 400 weight while retaining their size and tabular numerals. QA /root/qa reviewed the scoped CSS change. Chrome comparison with version 29 confirmed the inherited 400 weight on the Middleton forecast at 1440 and 390 pixels. Lint, all 190 tests, and the production build passed.

Sites version 30 published source bfa99bfd1259e060289bfb178cedca413d60315f. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_48381b54430c8191ace962b850c0d892. Deployment appgdep_6b137b42c43c8191bcd3314e836f8d71 succeeded. Chrome confirmed that all hourly values use weight 400 on the live Middleton forecast at 1440 and 390 pixels.

## White Forecast Values

Lance requested white text across the colored forecast bars. The regular theme now uses white for all hourly values, with a thin dark outline on the brighter backgrounds. Forecast fills and the matching nightly strip keep their colors. Red Mode keeps the red text used throughout that theme.

Designer /root/designer and QA /root/qa reviewed the scoped CSS change. Lint and the production build passed. Coordinator compared version 30 and the updated Middleton forecast in Chrome at 1440 and 390 pixels, verifying white values at regular font weight on the existing colors and the original Red Mode palette.

Sites version 31 published source 2327ca44456f7a2fa940f5bfc1fa10db71f82ea3. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_f86510f08bfc819199723f368219d1b2. Deployment appgdep_6b137c607bc88191aca583450b777fe5 succeeded. Chrome verified white text and preserved fills on the public Middleton forecast at 1440 and 390 pixels, with the red text palette in Red Mode.

## Remove Forecast Value Outlines

Lance requested plain white forecast values without the outline, including Above Horizon. The regular theme keeps its white labels and removes the text shadow. Red Mode retains its red labels.

QA /root/qa confirmed the final change is limited to the outline. Lint and the production build passed. Coordinator compared version 32 with the local Middleton forecast in Chrome at 1440 and 390 pixels. All hourly text in the regular theme was white with no shadow, and the silver Moon fill and Red Mode colors remained intact.

Sites version 33 published source 9399de092bf83bdfff6c6de79a4409678f3694e0. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_60fe81b6cec481919d2389e3ec21edd5. Deployment appgdep_6b137e26348c81919eb9db010c92af69 succeeded. Chrome verified white text without shadow on the live forecast at 1440 and 390 pixels.
