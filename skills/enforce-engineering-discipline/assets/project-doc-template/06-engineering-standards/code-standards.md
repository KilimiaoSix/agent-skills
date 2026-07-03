# Code Standards

## General

- Use Spec/OpenSpec as the source of truth for non-trivial behavior changes.
- Prefer OpenSpec CLI. If unavailable, maintain the manual Spec fallback under `openspec/`.
- Do not implement outside the active Spec/OpenSpec change tasks unless the artifacts are updated first.
- Prefer established local patterns over new abstractions.
- Keep responsibilities in their architectural layer.
- Remove obsolete code instead of leaving compatibility bridges.
- Use clear names and complete types where the language supports them.
- Avoid magic values; give repeated or domain-significant values a name.

## Layering

- Interface layer handles protocol and input/output adaptation.
- Business/orchestration layer handles decisions and workflow order.
- Persistence layer owns data access.
- Computation layer owns pure transformations and calculations.
- Integration layer adapts external services.
- Cross-cutting utilities must not contain product-specific decisions.

## Testing

- Map tests to Spec/OpenSpec requirements and scenarios when validating change work.
- Validate real paths for behavior changes.
- Cover boundary and important failure cases.
- Do not weaken failing tests without documenting a valid reason.
