# Project Documentation

This documentation template supports Spec/OpenSpec-first AI-assisted engineering work. Copy this directory to `doc/` for a single deliverable project, or to `{project_name}_doc/` for a multi-module project.

OpenSpec is preferred. If OpenSpec is unavailable, the manual Spec fallback under `openspec/` remains the source of truth for non-trivial change planning:

- Stable requirements: `openspec/specs/`
- Change scope: `openspec/changes/<change>/proposal.md`
- Design decisions: `openspec/changes/<change>/design.md`
- Implementation tasks: `openspec/changes/<change>/tasks.md`

Use this documentation tree for product background, architecture context, operations, work logs, and reports. Do not duplicate Spec/OpenSpec plans here.

## Structure

```text
01-product/                  Product overview, quick start, core capabilities
02-user-guide/               User-facing workflows and operation guides
03-architecture/             Architecture, technology choices, data model overview
04-feature-design/           Durable feature background and API notes
05-database/                 SQL, migrations, schema notes
06-engineering-standards/    Coding, testing, review, and Git standards
07-operations/               Environment, deployment, rollback, operations
08-resources/                API exports, diagrams, images, external references
09-agent-work-log/           AI/developer work logs
10-reports/                  Review, test, and verification reports
```

## Usage

At task start, read the active Spec/OpenSpec change and recent logs. During work, update Spec/OpenSpec artifacts when scope changes. After code changes, write or update a work log. When tests, reviews, database changes, architecture changes, or deployment changes are completed, update the corresponding stable documentation or report.
