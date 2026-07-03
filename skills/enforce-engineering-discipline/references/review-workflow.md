# Review Workflow

Use for code review, PR review, and working-tree review.

## Review Discipline

1. Re-read project standards before judging the code.
2. If reviewing a Spec/OpenSpec change, read `references/openspec-governance.md`, select the change, and load all context files from OpenSpec or manual fallback artifacts.
3. Define the review scope: files, modules, entry points, Spec/OpenSpec requirements, Spec/OpenSpec tasks, and excluded areas.
4. Every finding must include file, line, risk, violated constraint, and a concrete fix direction.
5. When one issue pattern is found, search for the same pattern elsewhere.

## Pass 1: System Scan

Build a full view before deep review:

1. List every file in scope and assign each one an architectural layer.
2. Map key dependencies: callers, callees, shared sessions, connections, caches, and external resources.
3. Map implemented behavior to Spec/OpenSpec requirements, scenarios, and tasks when a change is in scope.
4. Mark suspicious spots without deep-diving yet.

Output:

- File list with layer labels.
- Dependency map.
- Spec/OpenSpec coverage map when applicable.
- Suspicious point list.

## Pass 2: Deep Review by Dimension

Review each dimension explicitly:

### 1. Spec/OpenSpec Alignment

- Does implementation stay within proposal scope?
- Are all tasks complete only when actually implemented and validated?
- Do specs and scenarios match observed behavior?
- Does design.md still describe the implementation?

### 2. Architecture

- Does each file do only the work of its layer?
- Does any module borrow resources through an unrelated module?
- Do shared components contain product-specific decisions?

### 3. Code Quality

- Does the new code match local patterns?
- Are there duplicate branches, magic values, loose types, stale imports, or compatibility leftovers?
- Are zero, empty, null, and missing values handled with correct semantics?

### 4. Performance and Data

- Are there N+1 queries, full scans for counts, unbounded loads, or repeated hot-path work?
- Are shared resources documented as concurrency-safe?
- Are connection/session/transaction lifetimes correct?

### 5. Tests

- Do changed data, business, and interface paths have tests at the right level?
- Do tests verify the real path rather than only mocked pure functions?
- Are key boundary and error paths covered?

### 6. Frontend, if applicable

- Is state derived instead of duplicated where appropriate?
- Are async races, duplicate submissions, and stale responses guarded?
- Are formatting and transformation helpers reused consistently?

Output: findings grouped by dimension.

## Pass 3: Pattern Expansion

For every confirmed issue, ask: "Where else can this same pattern exist?"

Examples:

- N+1 query in one handler -> search similar handlers.
- Falsy value bug with `0` -> search related truthy/falsy checks.
- Shared session in one concurrent path -> inspect other concurrent paths.
- Missing type import -> inspect neighboring files with the same type pattern.

Output: newly discovered findings or explicit confirmation that no similar cases were found.

## Pass 4: Final Report

The report must include:

```markdown
## Scope
- Standards used:
- Spec/OpenSpec change:
- Files reviewed:
- Modules reviewed:

## Completion Assessment
- Module: percent complete and short conclusion

## Findings

### P0 Blocking
### P1 High
### P2 Medium
### P3 Low / Suggestion

For each finding:
- Location:
- Type:
- Violated constraint:
- Risk:
- Fix direction:

## Confirmed Good Parts
- ...

## Suggested Fix Order
- Batch 1:
- Batch 2:

## Acceptance Criteria
- [ ] ...
```

If there are no findings, say so directly and still list residual risks or test gaps.
