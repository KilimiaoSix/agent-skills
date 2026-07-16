---
name: goal-prompt-builder
description: Build concise, capability-preserving /goal commands for OpenAI Codex CLI 0.128+ that are audit-friendly and resistant to false completion. Use when the user wants to write, draft, generate, improve, or review a /goal prompt, including requests like "help me write a goal", "design a goal for X", "review my goal command", "make a goal for this repo", long-running Codex tasks, persistent agent objectives, Ralph loop style work, or "keep working until done". Produces a copy-pasteable /goal command with outcome-focused scope and acceptance evidence, adds only necessary constraints and stop conditions, keeps the complete final response within 4,000 characters, supports step-by-step, full-description, and hybrid workflows, reads project instructions when present, and checks audit-friendliness without prescribing the implementation path.
---

# Goal Prompt Builder

Use this skill to turn a fuzzy task request into a concise, audit-friendly `/goal` command for Codex CLI 0.128+.

The job is not to run `/goal`. Define the destination, evidence, and true boundaries while leaving Codex free to inspect, reason, choose tools, decompose work, edit necessary related files, test, retry, and select the implementation path.

## Output Contract

Final output should contain:

1. A fenced code block with the complete `/goal` command.
2. A short "key design choices" list with no more than 8 bullets.
3. An optional one-line audit-friendliness verdict, such as `审计友好度：优秀 · 7 项验收 · 0 风险标记`.

Keep the entire final response at or below 4,000 characters, including the `/goal` code block, rationale, whitespace, punctuation, and Markdown syntax. Condense examples and rationale first; do not remove the objective, necessary authority or safety boundaries, or the evidence needed to recognize completion. Never exceed the limit.

Do not provide a long tutorial after generating the command. The user needs copy-pasteable text and the minimum rationale needed to trust it.

## Preserve Model Capability

Use the minimum effective guardrails:

- Preserve Codex's normal ability to explore the repository, use available tools, choose an architecture or algorithm, split work into subtasks, test, diagnose failures, retry, and make necessary related edits.
- State outcomes and externally observable evidence instead of prescribing a file-by-file implementation plan.
- Add a constraint only when it comes from the user, project instructions, permissions, safety, compatibility, an explicit non-goal, or a proven project boundary.
- Do not invent tool bans, dependency bans, file allowlists, approval gates, exact implementation sequences, attempt limits, report formats, or commit structure merely to make the goal look rigorous.
- Treat scope as the primary area and intended outcome, not an exhaustive file allowlist. Allow related changes that are necessary to achieve the outcome unless an authoritative rule forbids them.
- Use `Stop if` only for conditions that invalidate the goal, require new authority, create material irreversible risk, or make progress genuinely impossible. Uncertainty, a failed test, or the first unsuccessful approach normally calls for investigation and iteration, not stopping.
- Treat scenario skeletons as menus. Remove irrelevant bullets and adapt the rest; never copy every guardrail by default.

## Golden Template

Use this structure and order. `Constraints` and `Stop if` are conditional sections; omit either section rather than adding filler when there is no material boundary or stop condition.

```text
/goal <objective>.

[Optional: First action: read X, Y, Z and report counts in the first progress update. Continue without waiting unless the user explicitly asks for a manual approval gate.]

Scope: <files / subsystem / feature area>.

[Optional: Include only when material.]
Constraints:
  - <non-negotiable safety / permission / compatibility boundary>
  - <explicit non-goal or protected area>
  - <project-specific rules from AGENTS.md / CLAUDE.md>

Done when:
  1. <verifiable artifact 1: cite file, command, test name, or measurable output>
  2. <verifiable artifact 2>

[Optional: Include only when material.]
Stop if:
  - <condition requiring new authority or invalidating the goal>
  - <material irreversible-risk condition>

[Optional: Use a token budget of <N> tokens for this goal. Include only when the user explicitly supplied a budget or explicitly asked for a budget recommendation.]
```

This order matches the way goal continuation audits work: objective first, scope to orient the search, constraints only for real boundaries, acceptance criteria to define success, and stop conditions only for genuine blockers.

Do not render bracketed `[Optional: ...]` notes verbatim. Either omit the optional section entirely or render it as normal `/goal` text only when its condition applies.

## Workflow

### 1. Choose Interaction Mode

Ask once at the start unless the user already provided enough detail:

```text
你希望用哪种方式生成 /goal？
A. 询问式：我一段一段问你，最稳
B. 全描述式：你一次描述需求，我只追问缺口
C. 混合式：先选场景模板，再问关键问题，默认推荐
```

If the user does not choose, use C. Do not block progress on this choice when enough information is already available.

### 2. Detect Project Type Before Asking

Inspect available context first:

- Conversation has repo URL, file path, or snippets: infer from those.
- `package.json`: Node / TypeScript.
- `pyproject.toml`, `requirements.txt`, or `setup.py`: Python.
- `*.xcodeproj/` or `Package.swift`: Swift / iOS.
- `Cargo.toml`: Rust.
- `go.mod`: Go.
- `astro.config.*`, `next.config.*`, `_config.yml`, or `mkdocs.yml`: static / docs project.

If a GitHub URL is provided and internet access is available, inspect README and top-level config files. Read `AGENTS.md` and `CLAUDE.md` when present; these project rules override defaults.

When detection succeeds, state it in one sentence so the user can correct it. Then load the relevant section of `references/project-types.md`.

If detection fails, ask one concise question:

```text
我没法自动判断项目类型：这是 Node / Python / Swift / Go / Rust / 静态文档 / 其他？
```

### 3. Select Scenario Template

Ask which scenario fits, then load the matching section from `references/scenarios.md`:

| Option | Scenario |
| --- | --- |
| A | Refactor: one file, module, or subsystem |
| B | Feature: especially with SDD/OpenSpec style specs |
| C | Batch: tests, bug fixes, renames, repeated work |
| D | Archaeology: read-only research/reporting |
| E | UI Audit: compare claimed behavior with implementation |
| F | Gatekeeper: evaluate whether a PR/change is mergeable |
| G | Custom: use the bare golden template |

Each scenario has different audit pressure. Feature goals should prefer a `First action: read specs and report counts` guard that does not wait for confirmation by default. Archaeology goals should be explicitly read-only. Batch goals need a numeric target.

### 4. Gather the Required Inputs

Ask only for missing information. In hybrid mode, batch the missing fields into one concise question.

Objective:
- Use one sentence describing the end state.
- Turn noun phrases into verb phrases.
- Reject vague verbs like `improve`, `optimize`, `clean up`, `提升`, `优化`, `全部`, `彻底`.

Scope:
- Name the primary files, directories, subsystems, or feature area in play without pretending the list is exhaustive.
- Identify protected areas only when the user or repository provides a real non-modification boundary.
- Allow necessary adjacent-file changes by default and ask for a MUST NOT modify list only when brownfield risk or existing instructions make it relevant.

Constraints:
- Pull only applicable hard rules from `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, or user instructions.
- Treat project-type defaults from `references/project-types.md` as candidates, not automatic additions.
- Prefer mechanically checkable constraints over vague quality statements, and prefer no constraint over an invented one.
- Do not constrain implementation choices when an acceptance criterion can verify the same outcome.

Done when:
- Require enough verifiable evidence to distinguish completion from plausible-sounding progress; do not enforce a fixed count when one or two artifacts fully prove a small task.
- Each item should cite a file, command, test name, count, report path, or measurable artifact.
- Replace "tests pass" with an exact command plus expected exit code and summary when that command is known or discoverable; never fabricate it.
- Usually use 2-5 items, adding more only for independently enumerable requirements.
- Verify outcomes and behavior, not the model's private reasoning or exact sequence of steps.

Stop if:
- Include only relevant, mechanically detectable conditions that require escalation or truly prevent safe progress.
- Treat dependency, schema, destructive-operation, and protected-area guards as optional risk controls, not a mandatory checklist.
- Do not stop merely because a test fails or one approach fails; diagnose and iterate. Stop only when resolving the failure requires new authority, conflicts with an authoritative requirement, or remains impossible after reasonable investigation.
- For tested code, prohibit weakening unrelated regression tests. Allow an outdated expectation to change when the requested behavior intentionally changes it, provided the reason and replacement evidence are documented.

Token budget (optional):
- Do not invent or add a token budget by default.
- Include a token budget line only when the user explicitly supplied a budget or explicitly asked for a budget recommendation.
- If the user asks for a recommendation, propose a conservative budget based on scope:
  - 20K-40K for narrow single-file or prompt/report work.
  - 60K-100K for medium refactors or bounded feature work.
  - 120K-180K for spec-driven implementation across several modules.
  - Above 300K usually means split into multiple goals.
- If the user did not mention budget, omit the entire `Use a token budget...` line from the final `/goal`.

## Audit-Friendliness Check

Before outputting the final command, internally check:

- Acceptance evidence: sufficient for the task's size; one item may be enough for an atomic task, while independently enumerable requirements need separate evidence.
- Vague verbs: `improve`, `optimize`, `clean up`, `全部`, `彻底`, `all`, `everything`.
- Constraint necessity: every constraint traces to an authoritative boundary or concrete risk, and does not prescribe an implementation choice without need.
- Capability preservation: exploration, tool choice, decomposition, testing, iteration, and necessary related edits remain available unless explicitly restricted.
- Stop-if specificity: concrete authority, conflict, irreversible-risk, or impossible-state condition beats "if unclear"; an empty section is better than filler.
- Token budget: absent by default; if present, it must be explicitly user-supplied or explicitly requested.
- Mechanical verifiability: every Done when item should have a concrete evidence target.
- Length: the complete final response, including Markdown syntax, is no more than 4,000 characters.

If a missing fact would materially change authority, scope, or success, surface that gap and ask one concise question. Otherwise state a reasonable assumption and render the command without blocking.

## References

Load only the reference needed for the current case:

- `references/project-types.md`: project defaults, likely commands, and traps for Node/TypeScript, Python, Swift/iOS, Go, Rust, static/docs, and unknown projects.
- `references/scenarios.md`: fillable skeletons and rationale for refactor, feature, batch, archaeology, UI audit, gatekeeper, and custom goals.
- `references/examples.md`: worked examples, including when to push back instead of rendering.

## Hard Rules

1. Do not write Stop if as "if unclear, stop"; ask for concrete conditions.
2. Do not let `all`, `everything`, `全部`, or `彻底` pass without converting them into numbers or enumerable sources.
3. Do not include a token budget unless the user explicitly supplied one or explicitly asked for a recommendation.
4. Do not constrain tools, implementation strategy, architecture, task decomposition, iteration, or necessary related edits unless an authoritative rule or concrete risk requires it.
5. Do not turn ordinary uncertainty, a failed test, or an unsuccessful attempt into a stop condition; let the model investigate and recover.
6. For goals touching tested code, protect regression integrity without forbidding legitimate test updates required by an intentional behavior change.
7. For SDD/OpenSpec feature goals, read the authoritative spec before implementation and report concise evidence of what was read; do not require user confirmation unless the user explicitly requests an approval gate.
8. For brownfield projects, ask about MUST NOT modify lists only when repository evidence or the change risk makes the question material.
9. Treat all reference skeletons as adaptable menus; omit irrelevant constraints, acceptance items, and stop conditions.
10. Keep the complete final response within 4,000 characters; never exceed this limit.
11. If the user only asks for a blank template, provide the template and skip the interview.

## What This Skill Does Not Do

- Does not start or manage the `/goal` run.
- Does not validate the current repository state unless needed to draft the prompt.
- Does not support Codex versions older than 0.128.
- Does not generate `/plan`, `/compact`, or unrelated Codex command prompts.
