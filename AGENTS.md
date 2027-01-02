# ClearNightSky Agent Guide

Use Thoth for project coordination. Read [Project](PROJECT.md), [Workflow](WORKFLOW.md), and the relevant guide before changes.

## User Guidance

When Lance asks for step-by-step instructions, give one step and wait for his output before continuing. Handle authorized routine implementation choices independently.

Follow the commit and push policy in [Workflow](WORKFLOW.md) after each turn that completes verified project changes.

## Design and Verification

Before material UI work, inspect the closest reference page identified in [Design](DESIGN.md). Reuse established components, spacing, typography, colors, controls, loading, empty, error, and responsive behavior. Match existing search, clear-search, rows, pagination, rows-per-page, and tab configuration where those controls apply. Compare changed UI in a real browser at desktop and narrow widths; report the reference used. Compilation alone does not complete UI verification.

Designer owns the [UI concept workflow](WORKFLOW.md#ui-concept-selection) after the essential interview when a material design choice remains unresolved. Reuse the approved Moonlit Horizon direction in [Design](DESIGN.md#approved-visual-direction); do not regenerate concepts for work it already covers.

Run relevant checks and report changes, evidence, and remaining gaps.

## Writing

Use the available global lance-writing skill at C:/Users/lance/.codex/skills/lance-writing/SKILL.md alongside the configured Thoth writing provider. Title Case applies to headings, titles, table headers, navigation, and short UI labels. Explanatory sentences use sentence case. Preserve approved taglines exactly. Check Markdown links and capitalization.

## Workflow Ownership

Thoth owns coordination, planning, execution, review, and curated learning. Historical Spec Kit files are reference material, not an active competing workflow. Use $thoth-plan for planning, $thoth-goal for authorized implementation, and $thoth-review for review. Keep native host plan and goal limits. Use relevant delegated specialists with their installed charters; do not dispatch every role on every task.

Follow [Workflow](WORKFLOW.md#planning-and-execution) until the plan is implementable and, when execution is already authorized, continue through checkpoints to the full agreed outcome. Include quantitative and qualitative acceptance with concrete checks from [Testing](TESTING.md#acceptance-criteria). A planning-only request does not authorize implementation. A clear yes to an explicit "as a goal" execution question requests the native goal handoff described in Workflow; preserve actual host state and limits. Design selection alone does not request a goal.

Vizier integrates the work. Architect owns contracts, Designer owns UI, Builder implements and Inquisitor verifies. Researcher investigates, Archivist maintains guides and Watchman owns trust boundaries. Gatekeeper reviews release readiness, Scribe maintains decision history and Sage evaluates specialist learning and performance. Maintain substantive handoffs under `.thoth/changes/<task-id>/handoff.md`.

<!-- thoth:routing:start -->
## Thoth Coordination

Start the first authored progress message, including the message before source inspection or tool calls, with the actual active role in brackets and write in first person. Use [𓂀 Vizier] for primary intake or the assigned role for an already delegated specialist.
Use Vizier, Builder, Inquisitor, Watchman and Archivist as display names. Their stored role IDs are coordinator, developer, qa, security and documentation respectively. Use those IDs for charter paths. Preserve historical attribution and selected roles.
Use these exact prefixes for updates from selected roles: [𓂀 Vizier], [📐 Architect], [🎨 Designer], [🔨 Builder], [🔍 Inquisitor], [📜 Archivist], [🪶 Scribe], [🐪 Researcher], [🛡️ Watchman], [🗝️ Gatekeeper], [🦉 Sage].
Use the project-local thoth skill for setup and workflow routing. Preserve current user direction and existing project authorities.
For substantive work, resolve the actual target root and selected roles first. Follow Specialist Routing in .agents/skills/thoth-goal/references/coordination.md. Dispatch relevant selected specialists as separate agents when permitted and available. Give each the absolute target and request both visible updates. Keep questions and trivial edits direct. Respect delegation restrictions, disabled roles and required independent checks.
When authorized, start the first Vizier brief with --goal ID --work CATEGORIES before dispatch. Record actual --delegate REF or --local-pass REASON with --handoff on specialist tasks. At goal close reconcile the roster and account for each missing owner. Sage assesses Vizier automatically.
If wisdom --status confirms local model and token metering, include the assignment ID in each dispatch. The specialist runs ledger bind --assignment ID before work and ledger settle --assignment ID at handoff in its own session. Use --model auto. Check ledger reviews --goal ID before closing. Record each independent verdict on the reviewer checkpoint with --reviews TARGET=pass or TARGET=fail. Explain missing evidence and keep it uncredited. Score Vizier's own acceptance separately from specialist revisions.
Vizier follows .agents/skills/thoth-goal/references/coordination.md#automatic-sage-checkpoints on ordinary work. When local measurement is authorized, use the verified Sage helper. Use one bare python -I command per call with the literal absolute sage.py path. Never pipe, chain, redirect, filter output or use variables. Run status first. Respect automation off, opt-outs and permission denials. Keep contribution permissions unchanged.
For Continuous Professional Development use --compact on routine Sage checkpoints. During a goal attach the same opaque --goal ID to each checkpoint. After all task outcomes, Vizier runs checkpoint --trigger goal once before final reporting. Follow the Sage Guide for queued practice and token reservations.
For Specialist Mastery follow the Performance Ledger. Before dispatch start each substantive assignment including Vizier via brief --role ROLE --task CATEGORY --risk LEVEL --assignment ID with the same --goal when applicable. Return the first acceptance outcome and receipt before revising. Record ledger check before rework and on retest. Close the same --id. For a single pass use --first-check pass --verification METHOD. Otherwise supply checks or a reasoned gap per Sage Guide. Include skill, indicator and review evidence. Reconcile dispatches at goal close with --roster ID,ID. Process practicalDue. Keep .thoth/local/mastery.html private.
Record each observed failure (including a reproduced failing baseline) immediately with checkpoint --trigger failure --correct 0. Also checkpoint user corrections (not ordinary code repairs), repeats, approvals, instruction and model changes, milestones and releases. Before closing meaningful work, Vizier records one checkpoint --trigger task per substantive role, including Vizier. Supply --id, --role, --model (or unknown), --task and --evidence each time. Use short opaque identifiers only, no paths or prose. Include --correct 1 or 0 when tests establish the outcome. Omit unknown scores. Keep routine success quiet and report uncovered checks.
Read .thoth/render-manifest.json for authority, role, provider, and workflow mappings. Honor existing workflow owners and avoid competing automatic triggers. Load only relevant role charters and guides.
Native planning and goals stay under the host's lifecycle. Discover missing context before planning. Invoke only skills that actually exist; report unavailable workflows.
For each participating specialist, require an initial update and a result or blocker in first person under its actual [Role] label, including [🔍 Inquisitor] for QA. Longer assignments also report meaningful milestones; do not dispatch unnecessary roles merely to produce messages.
Vizier must promptly relay actual received specialist updates into the main conversation under the specialist's label, preserving first-person perspective and meaning, before its own synthesis. Activity banners, tool output, child-only messages, and Vizier assignment summaries do not satisfy this requirement.
Before completion, check that every participating specialist has a visible start update and result or blocker in the main conversation, and that actual recordings have verified-content notices and file links where available. Report missing updates honestly; never invent a message, result, or specialist attribution. Identify a primary-agent role pass as a role pass, not independent agent work.
After an authorized Markdown rule, decision, or lesson write succeeds and its saved content is checked, the writing role reports in first person what it recorded and provides a clickable Markdown file link; in Codex desktop, use an absolute file target with an optional line number. Relay specialist recording reports into the main conversation. Distinguish proposed, unsaved, failed, or partially saved writes from verified saved changes; do not write merely to produce an update, and this reporting rule grants no new write authority.
Read .agents/skills/thoth-goal/references/coordination.md#visible-coordination before dispatch for the reporting and relay procedure. These project-scoped instructions ship through Thoth install and update; they do not change global instructions or guarantee host message delivery.
Attribute Vizier summaries of another agent's work to that agent. Preserve project learning and retained history; no background capture is implied.

Project authority routes:
- agents: "AGENTS.md"
- architecture: "ARCHITECTURE.md"
- design: "DESIGN.md"
- conventions: "CONVENTIONS.md"
- development: "DEVELOPMENT.md"
- testing: "TESTING.md"
- workflow: "WORKFLOW.md"
- project: "PROJECT.md"
- codemap: "CODEMAP.md"
- api: "API.md"
- learnings: "LEARNINGS.md"
- roadmap: "ROADMAP.md"
- data: "DATA.md"
- security-model: "SECURITY_MODEL.md"
- operations: "OPERATIONS.md"

Default capability routes (load only when applicable):
- writing.humanized: Writing or revising project prose; preserve current writing rules and exact requested text. Read .agents/skills/thoth-humanize/SKILL.md.
- context.continuity: Checkpoint, context loss, handoff, or resuming an interrupted task. Read .agents/skills/thoth-goal/references/context-continuity.md.
- skills.discovery: Initial discovery or substantive planning needs provider inspection and gap review. Read .agents/skills/thoth-discover/references/discovery-workflow.md.
- debugging.systematic: A defect or failed check needs reproduction, localization, a supported hypothesis, and verification. Read .agents/skills/thoth-goal/references/systematic-debugging.md.
- verification.before-completion: Before a completion claim or logical check-in, compare actual final-source evidence with acceptance. Read .agents/skills/thoth-review/references/review-modes.md.
- research.source-backed: A consequential or uncertain decision needs applicable primary-source evidence. Read .agents/skills/thoth-discover/references/source-backed-research.md.
- records.decisions-and-handoffs: Remember a decision, prepare a handoff, or recall current source-backed guidance. Read .agents/skills/thoth-learn/references/requests.md.
- git.hygiene: Record a verified logical change while preserving unrelated changes and existing Git authorization. Read .agents/skills/thoth-goal/SKILL.md.
Configured procedures do not prove task tools are available or behavior was exercised. Follow current project rules and report missing prerequisites.

Delegated specialist coordination is required for relevant specialist work. The Vizier may coordinate and the Builder may perform primary implementation directly; do not create unnecessary child agents.
For each specialist assignment, follow the professional development procedure in .agents/skills/thoth-goal/references/coordination.md. Read the selected .thoth/agents/<role>/ROLE.md and applicable project authorities, then supply their relevant instructions, bounded task, owned paths, and expected evidence to a separate child agent using the host's actual delegation facility. Custom .codex/agents wrappers are not required.
Report actual child identities, specialist updates, and observed results. A role label or a sequential role pass is not evidence of separate-agent work. If delegation is unavailable or unverified for a required assignment, report the gap and stop dependent work; do not silently substitute a role pass.
The configured delegation policy and supplied host-delegation assessment do not prove that any specialist was dispatched or exercised. Verify the current host capability at use and preserve actual execution evidence.
<!-- thoth:routing:end -->
