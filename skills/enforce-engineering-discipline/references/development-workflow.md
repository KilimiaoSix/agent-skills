# Development Workflow

Use for feature implementation, bug fixes, refactors, and module additions.

## Pass 0: Bind to Spec/OpenSpec

Goal: make OpenSpec or manual Spec fallback the authority for scope, requirements, design, tasks, and acceptance criteria.

1. Read `references/openspec-governance.md` and `references/spec-standards.md`.
2. If OpenSpec CLI is unavailable or cannot initialize the project, read `references/spec-fallback.md` and create or select a manual Spec change.
3. Select or create the active Spec/OpenSpec change.
4. When OpenSpec CLI is available, run:

   ```bash
   openspec status --change "<name>" --json
   openspec instructions apply --change "<name>" --json
   ```

5. If using manual Spec fallback, read `openspec/changes/<name>/proposal.md`, `design.md`, `tasks.md`, and specs under `openspec/changes/<name>/specs/`.
6. If the apply instructions report `state: "blocked"`, or required manual Spec files are missing, stop and update artifacts before implementation.
7. Read every file path listed under `contextFiles`, or every required manual Spec file.
8. Extract:
   - Change name and schema.
   - Proposal scope.
   - Requirements and scenarios.
   - Design decisions.
   - Pending tasks.
   - Acceptance criteria.

Output: Spec/OpenSpec context summary and pending task list.

## Pass 1: Establish Judgment Criteria

Goal: define what "correct" and "well-integrated" mean before writing code.

1. Search for project instructions and standards: `README`, `CONTRIBUTING`, `CLAUDE.md`, `AGENTS.md`, `openspec/`, `doc/`, `docs/`, architecture notes, and coding standards.
2. Extract task-relevant constraints into a concrete checklist. Avoid vague items such as "keep layering clean"; name the actual rule and where it came from.
3. Inspect the documentation system. If supporting docs are missing, initialize them from `assets/project-doc-template/` using the rules in `references/documentation-sync.md`.
4. If no project-specific standards exist, use the standards template under `assets/project-doc-template/06-engineering-standards/` as the default baseline.

Output: a checklist of standards and constraints that can be verified later.

## Pass 2: Identify Runtime and Framework Constraints

Goal: avoid guessing about framework behavior.

1. Inspect dependency declarations and lockfiles.
2. List the key frameworks and libraries with exact versions.
3. Confirm relevant behavior from one of these sources:
   - Installed source or type definitions in the workspace.
   - Official documentation for the exact version.
   - Public documentation when the dependency is binary or closed source.
4. Prioritize lifecycle, concurrency, session, connection pool, transaction, rendering, caching, and resource ownership constraints.
5. If the relevant behavior cannot be confirmed, stop and ask the user.

Output: framework constraints that affect the implementation.

## Pass 3: Understand Code Relationships

Goal: know the real dependency shape before changing it.

Trace these paths as applicable:

- **Downward path**: entry point -> orchestration -> lower-level helpers -> persistence or framework boundary.
- **Upward caller path**: target file -> direct callers -> higher-level callers -> API, UI, job, command, or scheduler entry.
- **Inheritance path**: implementation -> base class/interface -> top-level contract.
- **Horizontal pattern path**: similar files in the same directory, same feature family, same base type, or same route/service pattern.

Output a file map:

```markdown
### Direct edits
- `path/file.ext` - role: ..., expected change: ...

### Related callers
- `path/caller.ext` - role: ..., relationship: ...

### Related callees, contracts, or bases
- `path/base.ext` - role: ..., constraint: ...

### Local patterns
- `path/similar.ext` - role: ..., pattern to follow: ...

### Excluded after inspection
- `path/other.ext` - reason: ...
```

Do not say the code is understood without this map.

## Pass 4: Define Layer Ownership

Goal: decide exactly where each responsibility belongs.

Use this layer test:

| Responsibility | Layer |
| --- | --- |
| URL, HTTP, UI event, CLI flags, parameter parsing | Interface layer |
| Workflow ordering, permissions, business decisions | Orchestration/business layer |
| SQL, ORM queries, data storage, migrations | Persistence layer |
| Pure computation, statistics, transformations | Computation layer |
| External API adapters, protocol conversion | Integration layer |
| Logging, caching, metrics, retries, middleware | Cross-cutting utility |

Common violations:

| Violation | Symptom | Correction |
| --- | --- | --- |
| Data logic moved up | Business layer builds queries | Move query construction to persistence |
| Business logic moved down | Repository decides business eligibility | Move decision to business layer |
| Interface bloat | Route/controller contains workflow logic | Move workflow to service/use-case layer |
| Borrowed access | Module reaches through another module for resources | Inject or obtain the correct local dependency |
| Layer skipping | Interface directly calls persistence | Add the missing orchestration boundary |
| Computation mixed in | Business/persistence contains large calculations | Extract a computation helper |

Output an implementation table:

```markdown
| File | Change type | Layer | Reason |
| --- | --- | --- | --- |
| `service/x.ts` | modify workflow | business | coordinates validation and persistence |
```

The table must map each file to one or more Spec/OpenSpec tasks. If a needed edit has no task, update the tasks before editing.

## Pass 5: Implement Precisely

1. Work through pending Spec/OpenSpec tasks in order unless dependency order requires a different sequence.
2. Edit only files listed in the implementation table unless new evidence requires updating the table first.
3. Follow the closest local pattern found in Pass 3.
4. Delete obsolete code rather than preserving compatibility wrappers.
5. Keep comments rare and useful; explain non-obvious decisions, not obvious statements.
6. Do not make unrelated improvements.
7. Mark a Spec/OpenSpec task complete only after code changes and relevant validation for that task are done.
8. If implementation reveals a spec or design conflict, stop and update the Spec/OpenSpec artifacts before continuing.

## Pass 6: Self-Review

Run up to three fix-and-check loops:

1. Re-read the active Spec/OpenSpec artifacts and the standards checklist from Pass 1.
2. Review the change across these dimensions:
   - Spec/OpenSpec alignment: proposal scope, specs, scenarios, design, and tasks match the implementation.
   - Architecture: layering, dependency direction, ownership, resource access.
   - Code quality: duplication, naming, types, magic values, stale code, value semantics.
   - Performance and data: N+1 queries, unbounded scans, hot paths, concurrency, resource lifetimes.
   - Tests: real path coverage, boundary cases, failure paths.
   - Frontend if applicable: state ownership, derived state, async race protection, duplicate submissions.
3. Run `openspec validate "<name>" --strict` before final completion when OpenSpec CLI is available; otherwise run the manual validation checklist in `references/spec-fallback.md`.
4. Fix every confirmed violation.
5. Repeat until no known violations remain or three rounds have been reached.

If three rounds are not enough, stop and report the remaining issues.

## Refactor Rules

- Understand why the old design existed before replacing it.
- List all downstream dependencies before moving boundaries.
- Remove obsolete code in the same refactor; do not leave a partial transition state.
- Keep the refactor within the user-approved scope.
- Keep the Spec/OpenSpec design and tasks current when the refactor shape changes.
