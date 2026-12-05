# Doctor Repair Verification

Owner: Coordinator. Completed December 5, 2026 under the explicit `thoth doctor fix` request.

## Findings and Repairs

Reviewed source: `57dffffa838676c02ad7c534c184864f7d37341a` plus the repairs described below. Documentation (`/root/documentation`) reviewed all fifteen mapped authorities and their consequential source claims. QA (`/root/qa`) independently verified the six affected guides. Both were actual delegated children; neither result establishes automatic routing in future sessions.

| Authority | Owner | Finding and Resolution |
| --- | --- | --- |
| Project | Coordinator | Repaired the intake regression to inline expansion using the approved five-track Night Cards and `src/App.tsx:272`. The repair restores HEAD content. |
| Design | Designer | Restored icon provenance to `docs/design/production-icon-exports.md`; the intake target `public/icons/README.md` was absent. The repair restores HEAD content. |
| Architecture and Security Model | Architect and Security | Corrected HTML caching to `Cache-Control: no-store`, matching `server/worker.ts:28`. This changes documentation, not the security contract or implementation. |
| Development and Operations | Developer and Gatekeeper | Scoped Node/PATH and port 5174 observations to the December 1 implementation session, supported by its retained handoff. Current sessions must use their actual runtime and printed URL. |
| Operations | Gatekeeper | Corrected lookup smoke instructions: one result loads directly; multiple results require selection, matching `src/App.tsx:94` and API guidance. |

Agents, Conventions, Testing, Workflow, Code Map, API, Learnings, Roadmap, and Data required no correction in this bounded review. Their command declarations, navigation, recommendation rules, storage boundaries, and historical verification scope agreed with inspected sources. No application or managed installation files changed.

## Verification

- The installed dev.46 helper matched the requested pin and the private installed baseline. All 92 tracked artifacts were healthy; no transactions were pending.
- The final Doctor run used `--documents --capabilities --host codex` and the established verified executable/home. It returned acceptable status, `sources-verified`, and zero findings. All eight configured capability routes were inspected.
- Mechanical coverage: 74 documents, 249 local links, zero findings; 19 external links were skipped. The helper's semantic-review field remains `not-run`; the separate Documentation review supplies the semantic evidence.
- Documentation checked 121 links across all fifteen guides; QA checked 71 links across the six affected guides. Both reported zero failures. `git diff --check` passed.
- The first catalog run observed files changing during repairs and returned `installation-observations-changed`. A new run after edits stopped passed; the earlier result was not treated as successful.
- Supported Scribe recall returned `read`, one scanned record, complete scoped coverage, and no issues. This establishes readability for that query, not complete saved-decision coverage. Raw capture remains disabled; no learning or history was rewritten.
- The cached update advisory reported dev.46 current. No upgrade was applied.

The four-guide diff and this handoff are documentation-only and require no application build, browser test, or redeployment. Fresh-session automatic activation, all-role memory coverage, live application behavior, and external provider terms were not tested. Existing historical evidence remains historical. Commit and push follow Workflow; Git retains the final commit identity.
