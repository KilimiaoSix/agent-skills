# SubAgent Contract

Use this reference when the negative-case package is large enough to benefit from parallel work. Keep prompts narrow and pass raw source artifacts, not conclusions from another worker.

## Parent Responsibilities

The parent agent owns:

- source-of-truth requirements summary;
- final output directory and file names;
- worker assignment;
- integration and conflict resolution;
- final traceability, accessibility, safety, and scope review;
- all user-facing decisions.

The parent must not ask workers to write the same file. Workers return artifacts in their own folder or in chat with clear file paths.

## Worker Types

### Source Audit Worker

Use for long or dense source documents.

Prompt shape:

```text
Use the requirements source at <path-or-url> to extract product goals, user roles, required pages, task flows, data entities, constraints, style/platform signals, and open questions.

Return only source-backed findings with citations or section references. Do not design screens.
Write results to <worker-dir>/source-audit.md if filesystem access is available.
```

### Negative-Case Screen Worker

Use one worker per page, route, or tightly scoped flow.

Prompt shape:

```text
Create a negative-case UI concept for <page-or-flow>.

Inputs:
- source summary: <path>
- negative-case theme: <theme>
- relevant source excerpts: <paths-or-text>

Return:
- screen purpose;
- bad layout/content/interaction choices;
- why each choice violates the source or user task;
- required states;
- corrected design principle;
- optional low-fidelity wireframe notes.

Do not create a final integrated package. Write only to <worker-dir>.
```

### Critique Worker

Use after the draft prototype exists.

Prompt shape:

```text
Review this negative-case UI package: <paths>.

Check whether every anti-pattern is source-backed, useful for critique, clearly non-production, and paired with a corrected design principle. Also check accessibility, edge states, safety, and missing source coverage.

Return findings ordered by severity. Do not rewrite the package.
```

### Static Prototype Worker

Use only when the user asks for a runnable static prototype.

Prompt shape:

```text
Build a static HTML/CSS negative-case prototype for <scope>.

Inputs:
- integrated prototype spec: <path>
- design notes: <path>
- output directory: <worker-dir>

Create minimal static files only. Do not use React, Figma, package managers, or network dependencies unless explicitly requested. Make the artifact clearly non-production.
```

## Coordination Rules

- Keep at most 6 active workers.
- Give each worker a disjoint scope.
- Ask workers to cite the source summary or original source sections.
- Ask workers to return concise QA notes.
- Parent reviews every worker artifact before integrating.
- If workers disagree, preserve the conflict as an open question or resolve it from source evidence.

## Do Not Delegate

Do not delegate:

- final user-facing answer;
- final package acceptance;
- edits to another worker's files;
- decisions to reduce page scope;
- production React/Figma implementation unless a later extension explicitly loads the appropriate skill.
