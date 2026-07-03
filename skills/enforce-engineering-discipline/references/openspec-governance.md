# OpenSpec Governance

OpenSpec is the preferred source of truth for non-trivial engineering changes. Use it for proposals, requirements, design decisions, task tracking, validation, and archive flow. Use `references/spec-standards.md` for the complete artifact authoring standard.

If OpenSpec is not available, first recommend installing it. If the user cannot install it or the task must proceed, load `references/spec-fallback.md` and maintain equivalent process files manually.

## Applicability

Require OpenSpec for:

- New features.
- Bug fixes with behavioral impact.
- Refactors.
- Module additions.
- API, data model, architecture, workflow, permission, or UI behavior changes.
- Reviews or tests that validate a named change.

Do not require OpenSpec for:

- One-line obvious fixes.
- Formatting-only changes.
- Copy edits.
- Pure Q&A or investigation with no implementation.

If a "small" task begins to touch multiple files, behavior, architecture, data, or tests, promote it to an OpenSpec change before continuing.

## Preflight

Run these checks before non-trivial implementation:

```bash
openspec --version
test -d openspec
openspec list --json
```

If the CLI is missing:

1. Tell the user OpenSpec is recommended for this workflow.
2. Suggest installing OpenSpec before implementation.
3. If installation is not available or the user wants to proceed, enter manual Spec fallback from `references/spec-fallback.md`.

If the CLI exists but the project has no `openspec/` directory, initialize it. Prefer configuring both Codex and Claude Code when both tools are expected to use this repository:

```bash
openspec init . --tools codex,claude
```

If the installed OpenSpec version does not support one of those tool IDs, use the supported one and keep the repository artifacts tool-neutral.

## Change Selection

Use an existing active change when the user names one or only one active change clearly matches the task.

If no change exists, create one:

```bash
openspec new change "<kebab-case-name>"
openspec status --change "<kebab-case-name>"
```

Do not implement immediately after creating an empty change. Fill the required artifacts first.

In manual Spec fallback, create the same change directory and artifacts by hand. See `references/spec-fallback.md`.

## Required Artifact Flow

Use the workflow schema reported by OpenSpec. Do not assume fixed file names when CLI instructions provide context files.

Before implementation:

```bash
openspec status --change "<name>" --json
openspec instructions apply --change "<name>" --json
```

Read every file path returned under `contextFiles`. Treat those artifacts as authoritative:

- Proposal: why this change exists and what scope it owns.
- Specs: requirements and scenarios.
- Design: technical decisions and constraints.
- Tasks: implementation checklist.

If `state` is `blocked`, stop and complete or update the artifacts before implementation.

When authoring or updating any artifact, follow `references/spec-standards.md`.

## Implementation Rules

- Implement only pending tasks in the selected change.
- Keep each task scoped to the task text and artifact context.
- Mark a task complete only after code changes and relevant validation are done.
- If implementation reveals a design flaw, spec gap, or scope change, pause implementation and update the OpenSpec artifacts first.
- Do not use supporting `doc/` files to override OpenSpec. If they conflict, OpenSpec wins unless the user says otherwise.

## Validation Rules

Run OpenSpec validation before considering the change complete:

```bash
openspec validate "<name>" --strict
```

If using manual Spec fallback, run the checklist in `references/spec-fallback.md` instead.

Also run codebase tests or checks required by the change. OpenSpec validation confirms artifact coherence; project tests confirm runtime behavior.

Before archive, verify:

- All required artifacts are complete.
- All tasks are checked.
- Requirements and scenarios have implementation evidence.
- Tests or equivalent validation cover the changed real paths.
- `openspec validate "<name>" --strict` passes.

## Archive Rules

Archive only after implementation and validation are complete:

```bash
openspec archive "<name>"
```

If delta specs need to be synced to main specs, follow the OpenSpec archive or sync flow rather than manually moving files. If archive reports incomplete artifacts or tasks, ask the user before proceeding.

If using manual Spec fallback, archive by moving the change under `openspec/changes/archive/YYYY-MM-DD-<name>/` only after all fallback checks pass.
