# Testing Workflow

Use when writing tests, running tests, validating a fix, or proving a behavior change.

## Pass 1: Define Test Scope

1. Identify changed modules, functions, APIs, jobs, UI flows, data paths, and side effects.
2. If validating a Spec/OpenSpec change, load context files from `openspec instructions apply --change "<name>" --json` when CLI is available, or from manual fallback files under `openspec/changes/<name>/`.
3. Extract requirements and scenarios from Spec/OpenSpec specs using `references/spec-standards.md`, plus project-specific testing rules.
4. Choose the minimum meaningful test level:

| Change type | Minimum validation |
| --- | --- |
| New persistence method | Integration test against a real or test database |
| Business logic change | Core orchestration path, including key failure path |
| New interface/API | Success response, key error response, boundary inputs |
| Threshold or count logic | Below, exactly at, and above boundary |
| Bug fix | Reproduce the bug first, then prove the fix |
| Small formatting/config change | Relevant existing checks still pass |

5. List what will not be covered and why.

Output: test scope, Spec/OpenSpec requirement/scenario mapping, required level, boundaries, and exclusions.

## Pass 2: Write Real-Path Tests

Prefer tests that exercise the path users or jobs actually use.

Do not mock the core dependency that defines correctness:

| Path | Preferred validation |
| --- | --- |
| Database query | Real test database or isolated database fixture |
| Business orchestration | Real collaborators where practical |
| Background job | Trigger execution and verify side effects |
| API/UI route | Real request or browser-driven flow |

Mock only outer services that are expensive, nondeterministic, or unsafe, and keep contract assertions around the mock boundary.

## Pass 3: Run and Diagnose

1. Run targeted tests first.
2. Run nearby existing tests that cover callers or shared behavior.
3. If risk is broader, run the relevant full suite.
4. Run OpenSpec validation for change work when CLI is available:

   ```bash
   openspec validate "<name>" --strict
   ```

   If using manual Spec fallback, run the manual validation checklist in `references/spec-fallback.md`.

5. On failure, diagnose root cause before changing tests:
   - Test expectation wrong -> fix the test.
   - Product code wrong -> fix the code.
   - Environment/data problem -> document and stabilize the setup.

Do not skip, delete, or weaken failing tests without a stated reason that matches the project standard.

## Pass 4: Coverage Check

Compare results with Pass 1:

- Did every changed path get at least one meaningful check?
- Did every Spec/OpenSpec requirement and scenario get implementation or validation evidence?
- Did the real path run?
- Are boundary and error conditions covered?
- Is any core dependency mocked away?

If a gap matters, add tests and re-run.

## Test Report

When testing is complete, produce or update a test report:

```markdown
## Test Report

### Scope
- Spec/OpenSpec change:
- Modules:
- Test files:

### Results
- Passed:
- Failed:
- Not run:

### Covered Paths
| Spec/OpenSpec requirement/scenario | Runtime path | Test | Result |
| --- | --- | --- | --- |

### Boundary Cases
- ...

### Uncovered Items
| Item | Reason |
| --- | --- |
```
