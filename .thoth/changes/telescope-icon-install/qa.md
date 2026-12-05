# Telescope Icon QA

## Scope and Result

QA independently checked the selected `docs/design/telescope-left-offset-concepts/07-farther-left.png` installation in the working tree based on commit `81b9e1214075fabebb4eee998528e7f37257f73b`. Five exported PNGs and the icon references in `index.html`, `src/App.tsx`, and `public/manifest.webmanifest` passed the focused checks below. Unrelated Thoth and guide changes were outside this review.

## Checks Run

- Node 24.22.3 and npm 11.19.1 were selected with a process-local PATH. Global runtime settings were unchanged.
- `npm run build` passed TypeScript checking, Vite production compilation, and the Sites Worker build with 23 embedded assets.
- `npm test -- src/App.test.tsx server/worker.test.ts` passed 38 tests across two files, with no skipped tests reported.
- ImageMagick confirmed square dimensions of 32, 96, 180, 192, and 512 pixels. Every 8-bit RGB pixel matched a fresh uniform resize of the selected source using the implementation's `-resize NxN -strip` operation. No independent crop or distortion was introduced by the exports.
- Diff inspection found only cache-version query changes in the three consuming files. Each uses `?v=telescope-7`. The manifest matches the baseline after removing those queries; start URL, display mode, names, colors, purposes, and sizes remain unchanged.
- Direct requests against the built Worker returned HTTP 200 and exact exported PNG bytes for all five query-versioned icon URLs, with `image/png` content types. The versioned manifest returned its exact current JSON and `application/manifest+json`. Built HTML contains the revised favicon, Apple touch icon, and manifest URLs.
- `git diff --check` passed for the three changed consuming files.

## Reviewed SHA-256 Values

| File | SHA-256 |
| --- | --- |
| Selected source | b73203fa2ff23fcd44edcd83e3c6faff4e7d3ac85ab9d4006524c2b08f43ddba |
| `public/icons/app-32.png` | f2dd8c5ae486de7f2413740aea55529f7b6173cc217648f2ab5f267fec2d9691 |
| `public/icons/app-96.png` | 8e73b13b959129ce83d7990cf2f8df3de76b788b2599d0cf67c5c1ca8cfde647 |
| `public/icons/app-180.png` | fd533ffa293f7a55e686408c96bedc7045c8b4ce3bb892dfdae219aa97affcad |
| `public/icons/app-192.png` | b755225eb188847d3b9ba61bb0449c43fa55cc9429d1ce66ec916079b8f9dec9 |
| `public/icons/app-512.png` | c6b431c979aa439b86e05a0b08494ecba349582ec7f5e02c40dd76b0027f17c6 |
| `index.html` | af3a4b4dcbc9e3a5cbe8a97c80d6f31d5f22830b80e945beafe6e94dbd382d5b |
| `public/manifest.webmanifest` | 22ae41dd225fc0c388ab144ea6a6853eb93aabf5c3d9e27953dc2278105e3e9b |
| `src/App.tsx` | d4261f80772fcc5d1ecab44c794aa53be34b6ee831302631086c9d3f148daadf |
| QA build `dist/server/index.js` | f6c4caca3ab8e082301b615e08c0c057e7a2ddbf1678cf65af76ae30c255652c |

## Limits and Ownership

Designer owns the production-reference and actual desktop/narrow browser comparison. QA did not repeat that visual pass. This report verifies the selected artwork's export and integration, not catalog star accuracy. Physical iOS/Android home-screen icon refresh and installation caching remain untested. Coordinator owns publication and live verification; the successful local Worker checks alone do not establish deployment.
