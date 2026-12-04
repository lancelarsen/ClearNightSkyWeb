# Forecast Information

The footer information icon reveals links to the National Weather Service, Open-Meteo, and GeoNames. Fetched and issued times appear when there is a forecast. The icon toggles the panel, and Escape closes it and returns focus to the icon.

Designer /root/designer reviewed the existing Add to Home Screen control and recommended matching its button size and panel style. Coordinator compared the production footer with the updated app in Chrome at 1440 and 390 pixels, and also checked the new panel at 320 pixels. The live Middleton forecast provided actual timestamps for the comparison. The panel fit above the button at all three widths and did not overlap the open installation guide. With no forecast, the links appeared without timestamps. QA /root/qa reviewed the implementation and identified the obsolete assertion for always-visible sources. Lint, 185 tests, and the client and Worker build passed.
