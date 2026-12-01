# Workflow

Owner: Coordinator.

## Commit and Push

Lance selected Commit and Push on November 30, 2026. After each turn that completes verified project changes, commit and push those changes to origin/main at https://github.com/lancelarsen/ClearNightSkyWeb.git. Include only intended files, preserve unrelated unfinished work, and report verification or push failures. Discussion-only turns require no commit. Never commit secrets or private history. Follow branch protections and pull-request requirements if introduced. Pushing does not authorize merging. Application publication follows the explicit Sites authorization below.

## Publish Verified Updates

On December 1, 2026, Lance authorized publishing ClearNightSky to Codex Sites, connecting clearnightsky.ailabs.com, and publishing after every subsequent verified app update. He explicitly selected public access without sign-in. Reuse the Site project ID in .openai/hosting.json and preserve the custom-domain binding. After relevant tests and build pass, commit the intended changes, push to origin/main and the Site source repository through the Sites workflow, save the matching build, and deploy it. Verify the returned deployment result and a live forecast smoke check for runtime changes. Report publishing failures instead of claiming an update is live. Documentation-only changes that do not alter the deployed app need no redeployment. This is a delivery policy, not a scheduled background task.

Use the installed Sites skill and its supported source/package helper. Keep source credentials in session memory and stdin only. Retain the exact version/deployment identifiers for retries and rollback; do not create a replacement Site. See [Operations](OPERATIONS.md) for the hosted runtime and recovery procedure.

## Work and Review

Use Thoth planning for substantial changes, implementation for authorized work, and review against the final state. Keep the host's native plan and goal lifecycle. Relevant specialists work through actual delegation with installed charters and bounded assignments. Coordinator owns integration and the active handoff.

Perform routine reversible choices independently. Ask Lance only for consequential unresolved scope, tradeoffs, or missing authorization. For requested hands-on instructions, provide one step at a time.

Before check-in, inspect the diff, run relevant checks, review links and capitalization for documentation, and exclude private setup captures and local state. Record what changed, what passed, and remaining gaps. Do not treat generated routing as proof of fresh-session activation.

## Planning and Execution

Continue the interview until the plan identifies the agreed outcome and boundaries, ordered steps and dependencies, responsible roles, available capabilities, and quantitative and qualitative acceptance with concrete checks. Reuse settled answers, apply explained reversible defaults, and defer nonblocking choices with an owner and revisit trigger. Ask one necessary question at a time; saving an answer or committing a planning checkpoint does not finish the interview.

Once the plan is sufficient, continue the next implementation step if execution is already authorized and the host mode permits it. For a planning-only request, deliver the plan and, when offering execution, ask explicitly whether to build the agreed outcome "as a goal". A clear affirmative answer requests native goal execution; ordinary implementation approval or visual selection alone does not. Before creating a goal, inspect the actual host goal state, preserve a matching existing goal and its limits, and resolve a different unfinished goal without replacing it. Create only when the host permits it, include the agreed scope and quantitative and qualitative acceptance, and set a token budget only if Lance explicitly supplies one. Verify the creation result and continue authorized work in the same turn. If native controls are unavailable or host mode blocks execution, report the exact limitation without claiming activation or bypassing it. Setup-only scope likewise ends with setup.

During an authorized goal, answers, saved decisions, reviews, completed slices, and commits are checkpoints. Reconcile remaining work against the full objective and continue without requiring another "continue" request. When a missing answer blocks part of the work, explain the dependency and advance independent work. Respect explicit pauses, permissions, host restrictions, and goal limits. Complete the objective only when all required outcomes and [acceptance evidence](TESTING.md#acceptance-criteria) are satisfied, including qualitative review.

## UI Concept Selection

After the essential interview, Designer owns eight generated image concepts for a new UI or material unresolved design choice. Inspect the closest production references and preserve their design language unless Lance requests a redesign. Present eight individually inspectable, numbered and named images with consistent requirements and representative content, then wait for selection or an explicit delegation of the choice. Record the chosen image and constraints in [Design](DESIGN.md). Report incomplete generation or display as a gap; text descriptions do not substitute for concept images.

Reuse a still-applicable approved direction. Backend work, small changes following established patterns, and work covered by that direction do not require new concepts. Honor explicit instructions to skip or change the set. ClearNightSky already has the approved [Moonlit Horizon direction](DESIGN.md#approved-visual-direction); preserve that selection and its image instead of regenerating concepts. Selection alone does not authorize implementation or a native goal.

## Privacy and Continuity

External Thoth storage holds private managed state. Keep .thoth/local, raw transcripts, and curated setup input captures excluded from Git. Raw conversation capture is disabled; Scribe and Lance must resolve retention before enabling it. Project guides and intentional handoffs may be versioned after content review. Follow [Learnings](LEARNINGS.md).
