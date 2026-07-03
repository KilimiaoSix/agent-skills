# Output Contract

Use this reference when creating files for a negative-case package.

## Suggested Directory

```text
design-doc-to-ui-negative-case-run/
  source-summary.md
  negative-case-map.md
  prototype.md
  design-notes.md
  qa/
    review.md
  workers/
    <worker-name>/
      ...
```

If the user asks for runnable static output:

```text
design-doc-to-ui-negative-case-run/
  prototype/
    index.html
    styles.css
```

## source-summary.md

Include:

- source title, source type, and language;
- requested output language;
- product goal;
- target users and roles;
- required pages or flows;
- core tasks;
- important data and permissions;
- constraints, brand/style signals, and platform signals;
- open questions.

## negative-case-map.md

Use this table:

```markdown
| ID | Source Evidence | Negative Choice | User/Product Harm | Corrected Principle |
| --- | --- | --- | --- | --- |
```

Every row needs source evidence. If evidence is inferred, mark it as an inference.

## prototype.md

For each screen or flow, include:

- screen purpose;
- route or entry point;
- visible layout structure;
- primary components and content;
- bad interaction or information architecture choices;
- required states;
- cross-screen links;
- critique notes.

Use simple wireframe blocks when helpful:

```text
[Top Bar: unclear account switcher]
[Sidebar: duplicated navigation]
[Main: mixed analytics, actions, and alerts with no hierarchy]
[Footer: critical save action hidden below scroll]
```

## design-notes.md

Include:

- product reading;
- negative-case thesis;
- screen-by-screen critique;
- traceability notes;
- accessibility findings;
- safety and trust findings;
- corrected direction;
- optional React/Figma handoff notes.

## qa/review.md

Include checklist results:

- Source coverage complete or scoped.
- Every anti-pattern has source evidence.
- Prototype is coherent as a product flow.
- Negative choices are specific, not generic ugliness.
- Corrected principles are present.
- Accessibility and edge states are reviewed.
- Artifact is clearly non-production.

## Static Prototype Requirements

For `prototype/index.html`:

- Use plain HTML/CSS unless the user requests a framework.
- Keep all assets local or inline.
- Add a visible non-production title or banner.
- Make negative-case choices visible but not deceptive.
- Keep text readable enough for critique.
- Include comments only where they clarify source traceability or intentionally bad choices.
