# Clear Night Highlights

On December 12, 2026, Lance asked to hide viewing suggestions on cloudy nights. The forecast hook skips nights without any green time in darkness and keeps suggestions on individual cards in mixed weeks. See [Nightly Astronomy Highlights](../../../DESIGN.md#nightly-astronomy-highlights).

QA reproduced the issue on d589061 and compared production with the updated forecast in Chromium at 1440 and 390 pixels. A controlled Middleton forecast replaced a timed-out grid request. All four cloudy cards had zero highlights. The three green cards had five, six and six. Neither width had page overflow. Physical devices were untested.

Lint, the production build including TypeScript and the Worker, and all 284 tests passed under Node 24.23.0.
