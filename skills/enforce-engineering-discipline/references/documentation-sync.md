# Documentation Sync

Documentation is part of the engineering workflow, not an afterthought.

## Source of Truth

OpenSpec is authoritative for non-trivial change planning. If OpenSpec is unavailable, the manual Spec fallback in `references/spec-fallback.md` is authoritative until OpenSpec can be installed.

- `openspec/specs/` holds stable requirements.
- `openspec/changes/<change>/proposal.md` holds change scope and rationale.
- `openspec/changes/<change>/design.md` holds design decisions.
- `openspec/changes/<change>/tasks.md` holds implementation tasks.

Supporting documentation must not override Spec/OpenSpec. If supporting docs conflict with Spec/OpenSpec, update the docs or pause and ask which source should change.

## Documentation Location

Choose one:

- Single deliverable repository: use `doc/` at the repository root.
- Multi-module repository or multiple independent services: use `{project_name}_doc/` at the repository root.

If the correct choice is unclear, ask the user before initializing.

## Initialization

If the project has no usable documentation system, copy `assets/project-doc-template/` into the chosen documentation location before substantive code changes.

Recommend installing and initializing OpenSpec first for projects using this skill:

```bash
openspec init . --tools codex,claude
```

If OpenSpec cannot be used, create the manual Spec fallback structure from `references/spec-fallback.md`. Then initialize supporting docs if needed. Do this once per project. After initialization, update the existing documentation rather than recreating it.

## Standard Structure

```text
doc/ or {project_name}_doc/
├── 01-product/
├── 02-user-guide/
├── 03-architecture/
├── 04-feature-design/
├── 05-database/
├── 06-engineering-standards/
├── 07-operations/
├── 08-resources/
├── 09-agent-work-log/
└── 10-reports/
```

## Trigger Table

| Work node | Documentation action |
| --- | --- |
| Start of task | Read active Spec/OpenSpec change artifacts and recent `09-agent-work-log/` entries |
| New feature, behavior fix, refactor, or module addition | Create or update a Spec/OpenSpec change |
| Refactor or architecture change | Update Spec/OpenSpec design and supporting architecture notes |
| Any code file changed | Write or update a work log under `09-agent-work-log/logs/` |
| Database schema/index/migration change | Update `05-database/` |
| Feature completed | Sync OpenSpec specs during archive, or manually merge accepted fallback specs; update supporting `04-feature-design/` only if it contains durable background |
| Architecture boundary or technology change | Update `03-architecture/` |
| Review completed | Save review report under `10-reports/YYYY-MM-DD/` |
| Test completed | Save test report under `10-reports/YYYY-MM-DD/` |
| Deployment/config/dependency change | Update `07-operations/` |
| Product positioning change | Update `01-product/` |
| User workflow change | Update `02-user-guide/` |
| Engineering standard change | Update `06-engineering-standards/` |

## Work Log Rules

Location: `09-agent-work-log/logs/`

Name format: `YYYYMMDD_SessionNNN_task-name.md`

Required sections:

- Task summary.
- Pre-change snapshot.
- Files changed.
- Decisions and tradeoffs.
- Validation performed.
- Remaining risks.
- Suggested next steps.

Use the existing session log for continued work on the same task. Create a new log only when the task changes.

## OpenSpec Planning Rules

Use Spec/OpenSpec instead of supporting docs for work plans.

- Proposal scope belongs in `openspec/changes/<change>/proposal.md`.
- Requirements and scenarios belong in `openspec/changes/<change>/specs/`.
- Technical approach belongs in `openspec/changes/<change>/design.md`.
- Implementation checklist belongs in `openspec/changes/<change>/tasks.md`.
- Stable accepted requirements are synced to `openspec/specs/` through the OpenSpec archive/sync flow, or manually merged there in fallback mode.

## Report Rules

Review reports must follow `references/review-workflow.md`.

Test reports must follow `references/testing-workflow.md`.

Reports belong in `10-reports/YYYY-MM-DD/` when the project has supporting docs.

Keep implementation docs synchronized with actual code and Spec/OpenSpec. If a plan and implementation diverge, update Spec/OpenSpec first, document the final decision in the work log, and update stable supporting docs when the feature is complete.
