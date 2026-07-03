# Manual Spec Fallback

Use this when OpenSpec CLI is missing, cannot be installed, or cannot initialize the project. This fallback keeps the same core discipline by manually maintaining Spec process files.

Follow `references/spec-standards.md` for complete proposal, spec, design, task, traceability, and completion rules. This file only defines the fallback mechanics.

## Entry Rule

Before using fallback:

1. Tell the user OpenSpec is recommended.
2. Suggest installing OpenSpec.
3. If installation is unavailable, declined, or not practical for the current task, proceed with this fallback.

Do not use fallback to avoid OpenSpec when OpenSpec is available.

## Directory Structure

Create the same top-level directory name so the project can migrate to OpenSpec later:

```text
openspec/
├── project.md
├── AGENTS.md
├── specs/
└── changes/
    ├── <change-name>/
    │   ├── proposal.md
    │   ├── design.md
    │   ├── tasks.md
    │   └── specs/
    │       └── <capability>/
    │           └── spec.md
    └── archive/
```

Use kebab-case for `<change-name>` and capability names.

Create `project.md` for project-specific context and `AGENTS.md` for agent instructions when they do not exist. Keep them brief; stable behavior still belongs in specs.

## Required Files

Create `proposal.md`, `design.md`, `tasks.md`, and at least one capability spec under `specs/<capability>/spec.md` using `references/spec-standards.md`.

## Implementation Rules

- Read proposal, design, tasks, and specs before editing code.
- Implement only checked-in tasks from `tasks.md`.
- Add or update requirements before implementing behavior that is not represented in specs.
- Mark a task complete only after the related implementation and validation are done.
- If code reality conflicts with the spec, pause and update the spec/design/tasks before continuing.

## Manual Validation

Before considering the change complete, verify:

- `proposal.md` states why, scope, impact, and acceptance criteria.
- `design.md` explains the implemented approach and tradeoffs.
- `tasks.md` has no incomplete required tasks.
- Every changed behavior maps to a requirement and at least one scenario.
- Every requirement has implementation evidence.
- Relevant tests or runtime checks were run.
- Supporting docs and code describe the same behavior.

Record validation results in the work log or `10-reports/` if supporting docs exist.

## Manual Archive

After all checks pass:

```bash
mkdir -p openspec/changes/archive
mv openspec/changes/<change-name> openspec/changes/archive/YYYY-MM-DD-<change-name>
```

If stable requirements should remain active, copy or merge accepted requirements into `openspec/specs/<capability>/spec.md` before archiving.
