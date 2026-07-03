# Spec Standards

Use these standards when creating or updating OpenSpec artifacts or manual Spec fallback files. The goal is one source of truth that is precise, testable, and traceable from requirement to implementation.

These standards are aligned with OpenSpec v1.3.x conventions and the default `spec-driven` templates. If the installed OpenSpec CLI emits different artifact instructions, follow the CLI output and update this reference.

## Core Concepts

- **Change**: A bounded unit of work under `openspec/changes/<change-name>/`.
- **Capability**: A stable product or system behavior area. Use kebab-case names such as `user-auth` or `data-export`.
- **Proposal**: Explains why the change exists and what scope it owns.
- **Spec**: Defines what behavior the system SHALL provide.
- **Design**: Explains how the behavior will be implemented and why.
- **Tasks**: Ordered implementation and validation checklist.
- **Archive**: Completed change history after specs are synced or manually merged.

Use kebab-case for change names and capability names. Do not create one capability per file or class; create one capability per behavior area.

## Required Project Layout

An initialized Spec/OpenSpec project should keep this structure:

```text
openspec/
├── project.md
├── AGENTS.md
├── specs/
│   └── <capability>/
│       ├── spec.md
│       └── design.md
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

`specs/<capability>/design.md` is optional and should be used only for durable design context around an established capability.

## Required Change Layout

```text
openspec/changes/<change-name>/
├── proposal.md
├── design.md
├── tasks.md
└── specs/
    └── <capability>/
        └── spec.md
```

Stable accepted requirements belong in:

```text
openspec/specs/<capability>/spec.md
```

## proposal.md Standard

Use this structure:

```markdown
## Why

## What Changes

## Capabilities

### New Capabilities
- `<capability-name>`: <brief description>

### Modified Capabilities
- `<existing-capability>`: <what requirement changes>

## Impact
```

Rules:

- State the real problem or opportunity, not implementation steps.
- Keep scope explicit; name what changes and what does not.
- List new capabilities only when new requirement files are needed.
- List modified capabilities only when behavior requirements change.
- Identify affected code, APIs, dependencies, data, operations, or user workflows.
- Under `## What Changes`, explicitly document meaningful behavior changes with from/to/reason/impact comparisons when behavior is being modified:

  ```markdown
  **<Section or Behavior Name>**
  - From: <current state or requirement>
  - To: <future state or requirement>
  - Reason: <why this change is needed>
  - Impact: <breaking/non-breaking, affected users or systems>
  ```

## spec.md Standard

Delta specs in a change use section headers:

```markdown
## ADDED Requirements

### Requirement: <Requirement Name>
The system SHALL ...

#### Scenario: <Scenario Name>
- **GIVEN** <initial state, optional>
- **WHEN** <condition or trigger>
- **THEN** <expected outcome>
- **AND** <additional expected outcome>

## MODIFIED Requirements

### Requirement: <Existing Requirement Name>
The system SHALL ...

#### Scenario: <Complete updated scenario>
- **WHEN** <condition or trigger>
- **THEN** <expected outcome>

## REMOVED Requirements

### Requirement: <Deprecated Requirement Name>
Reason: <why removed>
Migration: <migration path if applicable>

## RENAMED Requirements

- FROM: `### Requirement: <Old Name>`
- TO: `### Requirement: <New Name>`
```

Rules:

- Every requirement must be observable and testable.
- Use `SHALL` or `MUST` for normative behavior.
- Keep one behavioral obligation per requirement.
- Use a level-3 heading exactly shaped as `### Requirement: <Name>`.
- Keep requirement names descriptive and under 50 characters.
- Ensure requirement headers are unique within a spec.
- Requirement headers are identifiers. Match existing requirements by normalized header: trim whitespace and compare case-sensitively.
- Do not put implementation details in requirement text unless externally observable.
- Every requirement must have at least one scenario.
- Scenarios are executable examples: they describe conditions and expected outcomes.
- Use a level-4 heading exactly shaped as `#### Scenario: <Description>`.
- Use bold step keywords: `**GIVEN**`, `**WHEN**`, `**THEN**`, `**AND**`.
- Use `GIVEN` only when preconditions need clarity.
- Use `AND` only for additional outcomes or conditions under the same scenario.
- Use concise sub-bullets under a step only when implementation-independent detail is needed.
- For ADDED requirements, include complete new requirement content.
- For MODIFIED requirements, include the complete modified requirement, not a diff or only the changed scenario.
- For REMOVED requirements, include the reason for removal and migration path when applicable.
- For RENAMED requirements, preserve behavior unless another section modifies it. If content changes too, include the modified content under `## MODIFIED Requirements` using the new header.

## design.md Standard

Use this structure:

```markdown
## Context

## Goals / Non-Goals

**Goals:**
- ...

**Non-Goals:**
- ...

## Decisions

### Decision: <Name>

## Architecture / Flow

## Data or API Changes

## Risks / Trade-offs

## Alternatives Considered
```

Rules:

- Explain decisions that affect architecture, data, API, performance, security, or user-visible behavior.
- Include non-goals to protect scope.
- Link decisions back to requirements when useful.
- Capture rejected alternatives when they clarify why the chosen path is correct.
- Keep design current when implementation proves an assumption wrong.

## tasks.md Standard

Use grouped, ordered checkboxes:

```markdown
## 1. <Task Group>

- [ ] 1.1 <specific implementation task>
- [ ] 1.2 <specific implementation task>

## 2. Validation

- [ ] 2.1 Add or update tests for <requirement/scenario>
- [ ] 2.2 Run relevant checks
- [ ] 2.3 Update supporting documentation or reports
```

Rules:

- Every task must be small enough to complete and validate.
- Tasks must map to requirements, design decisions, or required documentation.
- Include validation tasks.
- Include documentation/report tasks when behavior, architecture, data, or operations change.
- Do not mark a task complete before implementation and validation are done.

## Traceability Standard

Before implementation, be able to answer:

| Question | Required Evidence |
| --- | --- |
| Why are we doing this? | `proposal.md` |
| What behavior must exist? | `specs/<capability>/spec.md` |
| How will it be built? | `design.md` |
| What work remains? | `tasks.md` |
| How is it verified? | tests, runtime checks, or report mapped to scenarios |

During review or testing, map:

```text
Requirement -> Scenario -> Task -> Code path -> Test/check -> Result
```

## Change Lifecycle Standard

Use this lifecycle for non-trivial change work:

1. **Propose**: create proposal, specs, design, and tasks.
2. **Review**: review intent and expected behavior before implementation.
3. **Approve**: establish that the artifacts are good enough to implement.
4. **Implement**: follow `tasks.md`; update artifacts when reality changes.
5. **Deploy or deliver**: validate the runtime change in the relevant environment.
6. **Update**: sync or manually merge stable requirements into `openspec/specs/`.
7. **Archive**: move the completed change to `openspec/changes/archive/YYYY-MM-DD-<name>/`.

The lifecycle is fluid, not phase-locked. Artifacts may be updated any time new facts appear, but code must not outrun the artifacts.

## Completion Standard

A change is complete only when:

- Proposal scope matches actual implementation.
- Specs describe implemented behavior.
- Design describes the implemented approach.
- Tasks are complete.
- Requirements and scenarios have implementation evidence.
- Relevant tests or runtime checks passed.
- Supporting docs do not contradict Spec/OpenSpec.
- OpenSpec validation passes, or manual fallback validation checklist passes.
