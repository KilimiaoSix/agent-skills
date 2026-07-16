# goal-prompt-builder for Codex

Create concise, audit-friendly `/goal` commands for Codex CLI 0.128+ without unnecessarily restricting the model's capabilities.

[简体中文](README.md) · English

## What It Does

- Turns fuzzy long-running requests into copy-pasteable `/goal` commands.
- Defines completion through outcomes, scope, and verifiable evidence.
- Adds `Constraints` and `Stop if` only when they represent material boundaries.
- Preserves normal repository exploration, tool choice, solution design, task decomposition, testing, retries, and necessary related edits.
- Keeps the complete final response, including the command, rationale, and Markdown, within 4,000 characters.
- Includes a token budget only when the user supplied one or explicitly requested a recommendation.

## Core Principle

A goal should define the destination and evidence, not prescribe the implementation path.

- `Scope` identifies the primary work area; it is not an exhaustive file allowlist by default.
- `Constraints` come only from user instructions, project rules, permissions, safety, compatibility, explicit non-goals, or proven boundaries.
- `Done when` verifies outcomes and behavior rather than a fixed sequence of steps.
- `Stop if` is reserved for missing authority, authoritative conflicts, material irreversible risk, or genuinely impossible progress.
- A failed test or first failed approach normally triggers diagnosis and iteration rather than stopping.
- Scenario templates are adaptable menus, not checklists to copy verbatim.

Default structure:

```text
/goal <objective>.

Scope: <primary area and intended outcome>.

[Optional] Constraints:
  - <material boundary>

Done when:
  1. <verifiable outcome or artifact>

[Optional] Stop if:
  - <authority, conflict, irreversible-risk, or impossible-state condition>
```

## Install

For Codex:

```bash
git clone --depth 1 https://github.com/KilimiaoSix/agent-skills.git
mkdir -p ~/.codex/skills
cp -R agent-skills/skills/goal-prompt-builder ~/.codex/skills/
```

To use the skill from Claude Code when drafting Codex `/goal` commands:

```bash
mkdir -p ~/.claude/skills
cp -R agent-skills/skills/goal-prompt-builder ~/.claude/skills/
```

## Use

```text
Use $goal-prompt-builder to design a goal for migrating auth from v1 to v2.
```

## Scenarios

Includes adaptable templates for Refactor, Feature, Batch, Archaeology, UI Audit, Gatekeeper, and Custom work.

## Attribution

Adapted from win4r's [`goal-prompt-builder`](https://github.com/win4r/goal-prompt-builder) and released under the MIT License.
