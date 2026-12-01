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

Coordinator integrates; Architect owns contracts; Designer owns UI; Developer implements; QA verifies; Researcher investigates; Documentation maintains guides; Security owns trust boundaries; Gatekeeper owns release readiness; Scribe owns decision history. Maintain substantive handoffs under `.thoth/changes/<task-id>/handoff.md`.

<!-- thoth:routing:start -->
## Thoth Coordination

Start the first authored progress message, including the message before source inspection or tool calls, with the actual active role in brackets and write in first person. Use [Coordinator] for primary intake or the assigned role for an already delegated specialist.
Use the project-local thoth skill for setup and workflow routing. Preserve current user direction and existing project authorities.
Read .thoth/render-manifest.json for authority, role, provider, and workflow mappings. Honor existing workflow owners and avoid competing automatic triggers. Load only relevant role charters and guides.
Native planning and goals stay under the host's lifecycle. Discover missing context before planning. Invoke only skills that actually exist; report unavailable workflows.
Show actual role labels, including [QA], and write each role's own updates in the first person. Attribute summaries of another agent's work to that agent. Preserve project learning and retained history; no background capture is implied.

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

Delegated specialist coordination is required for relevant specialist work. The Coordinator may coordinate and the Developer may perform primary implementation directly; do not create unnecessary child agents.
For each specialist assignment, read the selected .thoth/agents/<role>/ROLE.md and applicable project authorities, then supply their relevant instructions, bounded task, owned paths, and expected evidence to a separate child agent using the host's actual delegation facility. Custom .codex/agents wrappers are not required.
Report actual child identities, specialist updates, and observed results. A role label or a sequential role pass is not evidence of separate-agent work. If delegation is unavailable or unverified for a required assignment, report the gap and stop dependent work; do not silently substitute a role pass.
The configured delegation policy and supplied host-delegation assessment do not prove that any specialist was dispatched or exercised. Verify the current host capability at use and preserve actual execution evidence.
<!-- thoth:routing:end -->
