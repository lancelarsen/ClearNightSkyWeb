# Automatic Astronomy QA

I reviewed the working implementation based on `7f2f0a570c96bfd317da7c18143535d601b5a1d7` as `/root/qa` on December 5, 2026. I read the QA charter, Testing, Development, architecture, and the specialist evidence. I wrote only the assigned domain, hook, provider and date-range rendering regressions, plus this report. I did not change application behavior, commit, or publish.

## Findings and Corrections

I returned these issues to the implementation owners and reviewed their corrections:

- Partial meteor coverage was filtered by containment, dropping valid portions of a night. The domain now unions applicable intervals and clips intersections, preserving gaps and boundary activity.
- Source peak-night dates entered the clock-time formatter. The new `date-range` precision keeps published calendar dates distinct from timed predictions. A rendering test preserves January 3 to 4 in both Chicago and Honolulu without inventing local hours.
- Invalid negative cloud values could receive the green-condition bonus. The hook now requires finite cloud values from 0 through 10 and astronomical darkness.
- The initial client validator accepted malformed records. Negative tests demonstrated three remaining crash paths after the first correction: numeric equipment notes, object descriptions, and timestamps outside the JavaScript Date range. The final validator rejects them and retains retry behavior.
- The OpenNGC version fallback produced a constant separator when ETags were absent. The importer now has a content-derived fallback. Duplicate IMO IDs and invalid edition dates are also rejected. The final backend tests cover these cases and preserve accepted-fetch timestamps on 304 responses.

No source blocker remains in the reviewed state. Security independently reported and verified its separate parser allocation and inherited-object-key corrections; I do not claim those findings as my own.

## Checks Run

I used Node 24.22.3 from the documented runtime directory. My full `npm test` run passed **267 tests across 21 files** after the importer, coverage, and validation corrections. Scoped ESLint passed for my three new test files and the amended NightHighlights test.

Coordinator then added hourly refresh while the page is visible and refresh on return to the foreground. I added a lifecycle regression and ran the affected hook, provider, and NightHighlights files: **20 tests passed across three files**, and hook-test lint passed. This later run checks visible hourly refresh, hidden-tab suppression, foreground refresh, disabled cleanup, and unmount cleanup. It is a separate checkpoint from the earlier 267-test full run; the suite now contains 268 tests. Coordinator owns final build and release checks.

At final handoff, Coordinator reported that the complete 268-test suite and full lint passed on the frozen source. That final full-run evidence is Coordinator's; my independently executed checkpoints are listed above.

The added cases verify:

- A larger usable pool produces exactly 48 candidates with deterministic ties and unchanged inputs. Invalid coordinates, unreachable southern objects, and overly faint known V magnitudes are excluded. Unknown magnitude and size stay unknown; useful size preference does not discard all other objects.
- Exact target ordering changes with green overlap and known Moon-below-horizon overlap, while the original forecast and its recommendations remain byte-for-byte unchanged. Unknown conditions add no bonus.
- A sourced shower without a radiant retains its activity and peak, with unavailable local visibility and no fabricated window.
- Coalesced equivalent weather/Moon intervals avoid rescanning on minute-clock splits. Changed conditions, location, or catalog content invalidate calculation. Obsolete responses do not replace accepted data.
- Shared client requests reuse the hourly cache without rewriting source timestamps. Failed refreshes are surfaced, accepted data is retained by the hook, and later retries recover. Invalid responses do not poison the successful-response cache.
- Existing backend tests cover independent source fallback, explicit annual dates, malformed/cyclic data, redirect rejection, byte/record bounds, source expiration, deduplication, and 304 freshness semantics.

`git diff --check` passed with line-ending normalization notices only. I inspected the exact-route dispatch in both server adapters; no NWS calculation or recommendation module changed for this feature.

## Full-Catalog Benchmark

I ran a Node benchmark with the bundled snapshot, Madison coordinates, and the seven observing nights beginning December 5, 2026. Weather was a declared fixture with known 5% cloud cover; Moon-below intervals came from the existing astronomical calculation. The benchmark included the complete shortlist and precise-highlight calculation for all seven nights.

| Measurement | Observed Value |
| --- | --- |
| Imported deep-sky targets | 12,094 |
| Bundled meteor profiles | 2 |
| Candidates entering each night's exact scan | 48 on each of seven nights |
| Seven-night calculation | 330 ms |
| Normalized catalog JSON | 3,639,910 bytes |

This was one desktop Node measurement, with module loading and forecast construction outside the timed interval. It is not a phone benchmark, network transfer measurement, or guarantee of future runtime. The source bounds the precise target loop to the shortlist; it does not claim exhaustive equal-precision evaluation of all catalog objects.

## Source and Browser Evidence

I independently opened the [current IMO calendar](https://www.imo.net/calendar/). Its published Quadrantid season crosses December 2026 into January 2027, and its peak-night labels are calendar dates. The parser tests preserve that year boundary and the source's precision. These selected profiles are not an exhaustive event catalog; omitted radiant coordinates remain unknown. The selected HTML profile's seasonal dates can differ from the older annual PDF fixtures, so they are not silently treated as identical editions.

Designer reports real Chromium comparisons at 1440, 390, and 320 pixels against the existing live reference. Successful data, Settings attribution, date-only peaks, Red Mode, source navigation, and fixed dates during horizontal scrolling were exercised. Separate synthetic 320-pixel fixtures covered long names, stale source states, and an initial HTTP 503 while all seven weather cards remained available. I read and attribute that evidence to [Design](design.md); I did not operate a browser in this assignment.

## Acceptance and Limits

| Criterion | Assessment |
| --- | --- |
| Automatic, bounded catalog and meteor imports | Satisfied by source review, complete test run, and Developer's live probe |
| More than twelve targets with at most 48 precise scans per night | Satisfied by domain regressions and the full-catalog benchmark |
| Green/Moon preference without changing forecast ranking | Satisfied by exact-selection and nonmutation tests |
| Missing radiants, source precision, partial coverage, and expired data remain honest | Satisfied by domain, importer, and rendering tests |
| Refresh, failure retention, provenance, and source validation | Satisfied by provider/hook/backend tests, including the later timer checkpoint |
| Existing layout and failure readability | Satisfied by Designer's separately reported desktop/narrow browser checks |
| Hosted release and deployed timeout behavior | Not verified by this QA assignment; Coordinator owns publication and hosted smoke checks |

No physical iPhone or Vespera hardware was tested. I did not perform a stalled production-upstream timeout or load-exhaustion test. The 12-second fetch timeout is configured in source; cache and refresh guarantees remain per isolate rather than persistent or globally coordinated. Source fallback retains dates and provenance, but does not create future meteor predictions.

## Reviewed Working Source

| File | SHA-256 |
| --- | --- |
| `src/domain/target-selection.ts` | `91F4377BE4E6750519245A2560C29FC7380EE59EF517A0CB924138179FAC44EC` |
| `src/domain/night-highlights.ts` | `ED459F8E7D0C9BB45C54BA3022A27EAEBB77965CD8EB6A01D6E05D979A87CDBF` |
| `src/hooks/useNightHighlights.ts` | `8F0068D8EB834398550BBF9969E5405E253A3635B00B61569A9858DB48BC5112` |
| `src/services/astronomy-catalog.ts` | `917DC3E01FE66897537F3AD200ACAB253AC5426D24CF2DD1EAACE0FEDCE521D7` |
| `server/astronomy.ts` | `EEC9195C66AD14E4EAEEAC7315C134BBF318F6076A65BDD37A37A71D54D6888C` |
| `server/astronomy-import.ts` | `B1D347D52378014046D8961268CBB8CA32B9EDEBBD5F1B98AF3771A8555A8F8F` |
| `src/data/automatic-astronomy.json` | `B4DE874078BA6479D057129508D6EB678A3D7C7140A7C65089963249766EFB2A` |
