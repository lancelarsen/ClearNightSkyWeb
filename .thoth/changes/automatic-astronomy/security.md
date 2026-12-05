# Automatic Astronomy Import Security Review

Owner: Security (`/root/security`). Reviewed the implementation working tree on December 5, 2026 using the Thoth Security review mode. This is a focused review of the new external-data boundary, not a penetration test or a claim about platform-wide abuse protection.

## Reviewed Boundary

The public GET adapter obtains data from three fixed HTTPS URLs: OpenNGC main and addendum CSV files, and the IMO calendar. Requests cannot select an upstream URL, headers or coordinates. Only the exact astronomy route without a query string is accepted. Node and Worker route the request through the same handler.

## Confirmed Controls

- Redirects are requested in manual mode and non-success responses are rejected. No arbitrary URL is derived from source content.
- Every fetch has a 12-second abort signal. Streamed byte caps apply even when Content-Length is absent; the caps are 5 MB, 300 KB and 1 MB respectively.
- Each isolate shares one pending refresh and applies a daily attempt cooldown. Last validated sources and a bundled fallback are independent; invalid data does not replace a healthy catalogue.
- IMO scripts are never evaluated. The importer extracts a JSON string, parses its reference table, rejects prototype keys, and limits reference depth, visits and table length.
- Source names are normalized text. Rendered text uses React interpolation; source links are fixed reviewed HTTPS URLs and the domain also filters unsafe links. No upstream article prose or HTML is inserted.
- The app adds no paid provider, credential, account, persistent server database, visitor-coordinate transmission to astronomy sources, or application request logging.
- The response contains an upcoming-eight-day IMO extract in the app's own presentation model rather than a full annual calendar export. OpenNGC's attribution, modification notice and CC BY-SA license are retained.

## Findings and Resolution

1. The initial CSV scanner checked the 20,000-row limit only after constructing all rows. A byte-bounded malformed CSV can still allocate millions of tiny rows or columns before that check. Enforce row, column and field bounds during scanning. This is an availability concern at the upstream-data boundary; it is not a caller-controlled SSRF path.
2. The initial object-type lookup used an ordinary object's inherited properties. A direct parser probe with `Type=constructor` returned a target with a function-valued `kind`; JSON serialization then omitted that property. Use an own-property lookup or Map and add negative tests for inherited keys. This affects schema integrity and availability, not code execution.

Both findings were sent to Coordinator and Developer and corrected by Developer. I inspected the final scanner: it rejects more than 20,000 nonempty rows, 100 columns per row, or 65,536 characters per field during scanning. Object categories now require `Object.hasOwn`. The new negative tests exercise inherited keys and each allocation boundary. I reran the importer suite after those changes: all 11 tests passed. No unresolved finding remains in this focused review.

Final reviewed SHA-256 values:

- `server/astronomy-import.ts`: `B1D347D52378014046D8961268CBB8CA32B9EDEBBD5F1B98AF3771A8555A8F8F`
- `server/astronomy.ts`: `EEC9195C66AD14E4EAEEAC7315C134BBF318F6076A65BDD37A37A71D54D6888C`

## Verification and Limits

`npm test -- server/astronomy.test.ts` passed all 10 initial tests and all 11 final tests under Node 24.22.3. Those tests cover destination and method restrictions, parameters, malformed and cyclic source data, independent fallback, refresh coalescing, redirects, streamed size caps, ETag timestamp handling and the two corrections above. The inherited-key probe independently demonstrated finding 2 before correction. No load-exhaustion test or production timeout test was performed. Cache and refresh limits remain per isolate, not a global or per-client rate quota. Hosted runtime and browser checks belong to QA and the publication handoff.
