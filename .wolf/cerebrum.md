# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-05-14

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->

## Key Learnings

- **Project:** 银发AI项目
- **Description:** AI 驱动的银发旅游行程风险评估平台。

- **CI/CD Stack (2026-05-18):**
  - 6 workflows: `ci.yml` (lint/test/typecheck/migration/docker/security), `pr-checks.yml` (title-lint/size-label/auto-assign), `codeql.yml` (Python+JS/TS weekly), `dependency-review.yml` (license+vuln on dep changes), `stale.yml` (auto-close PRs 14d/issues 60d), `rollback.yml` (DB downgrade + Docker rebuild)
  - Backend: ruff (check+format) + mypy strict + pytest (cov≥80%) with PostgreSQL+Redis service containers + Alembic migration test with pgvector
  - Frontend: eslint + prettier + tsc --noEmit + vitest + Playwright E2E
  - Security: pip-audit + npm audit + Trivy filesystem + CodeQL + dependency-review
  - All jobs have `timeout-minutes`; `workflow_dispatch` supports skip-e2e/skip-security
  - Concurrency: `cancel-in-progress: true` for CI; group by workflow+ref

## Do-Not-Repeat

<!-- Mistakes made and corrected. Each entry prevents the same mistake recurring. -->
<!-- Format: [YYYY-MM-DD] Description of what went wrong and what to do instead. -->

## Decision Log

<!-- Significant technical decisions with rationale. Why X was chosen over Y. -->
