# Branch Protection & CI/CD Configuration Guide

## Required Rulesets (GitHub Repository Settings → Rulesets)

### 1. `main` / `master` Branch Protection

**Rule name:** `production-branch-protection`

**Target:** `main`, `master`

**Required status checks to pass before merging:**

| Check | Workflow | Description |
|-------|----------|-------------|
| `backend-lint` | CI | Ruff check + format + mypy typecheck |
| `backend-test` | CI | pytest with PostgreSQL + Redis (cov ≥80%) |
| `backend-migration` | CI | Alembic upgrade + pgvector extension check |
| `frontend-lint` | CI | ESLint + Prettier |
| `frontend-typecheck` | CI | TypeScript `tsc --noEmit` |
| `frontend-test` | CI | Vitest |
| `frontend-e2e` | CI | Playwright E2E (can skip via `workflow_dispatch`) |
| `docker-build` | CI | Docker image build + compose smoke test |
| `security-scan` | CI | pip-audit + npm audit + Trivy (can skip via `workflow_dispatch`) |
| `title-lint` | PR Checks | Conventional Commits PR title validation |
| `CodeQL` | CodeQL Analysis | Security-extended code analysis (Python + JS/TS) |
| `dependency-review` | Dependency Review | License + vulnerability review on dep changes |

**Additional rules:**

| Setting | Value |
|---------|-------|
| Require a pull request before merging | ✅ On |
| Required approvals | **1** |
| Dismiss stale pull request approvals when new commits are pushed | ✅ On |
| Require review from Code Owners | Optional (recommend if CODEOWNERS exists) |
| Require approval of the most recent reviewable push | ✅ On |
| Require conversation resolution before merging | ✅ On |
| Require signed commits | Optional |
| Require linear history | Optional (recommend) |
| Require deployments to succeed before merging | Optional (for staging env) |
| Do not allow bypassing the above settings | ✅ On |
| Restrict who can dismiss pull request reviews | ✅ On |
| Allow force pushes | ❌ Off |
| Allow deletions | ❌ Off |
| Block force pushes | ✅ On |

### 2. PR Naming Convention

**Recommendation:** Use Conventional Commits format for PR titles. Enforced by `pr-checks.yml → title-lint`.

```
feat: add real-time risk scoring
fix: resolve race condition in agent runner
test: add kill rules integration tests
chore: update dependencies
docs: add CI/CD setup guide
refactor: extract risk engine from assessor
perf: optimize LLM extractor batch processing
ci: add CodeQL security scanning
build: update Docker base images
revert: rollback to v0.2.0
```

### 3. CODEOWNERS (Optional)

Create `.github/CODEOWNERS`:

```
# Backend
silver-travel-risk/backend/ @team-backend

# Frontend
silver-travel-risk/frontend/ @team-frontend

# CI/CD
.github/workflows/ @team-devops

# Security-sensitive paths
silver-travel-risk/backend/app/services/llm_extractor.py @team-security
silver-travel-risk/backend/app/agent/safety.py @team-security
silver-travel-risk/backend/data/rules.yaml @team-security
```

## Workflow Reference

| Workflow | File | Trigger | Purpose |
|----------|------|---------|---------|
| **CI** | `ci.yml` | push, PR, manual | Lint, test, typecheck, build, security |
| **PR Checks** | `pr-checks.yml` | PR open/edit | Title lint, size label, auto-assign |
| **CodeQL** | `codeql.yml` | push, PR, weekly | Deep static analysis (Python + JS/TS) |
| **Dependency Review** | `dependency-review.yml` | PR (dep changes) | License + CVE review on new deps |
| **Stale** | `stale.yml` | daily cron, manual | Auto-close stale PRs (14d) + issues (60d) |
| **Rollback** | `rollback.yml` | manual | DB downgrade + Docker image rebuild |

## CI Timeout Policy

| Job | Timeout (min) | Rationale |
|-----|---------------|-----------|
| backend-lint | 5 | Ruff + mypy finish quickly |
| backend-test | 10 | ~25 integration tests with DB + Redis |
| backend-migration | 5 | Single alembic upgrade + pgvector check |
| frontend-lint | 5 | ESLint + Prettier |
| frontend-typecheck | 5 | tsc --noEmit |
| frontend-test | 10 | Vitest with coverage |
| frontend-e2e | 15 | Playwright with browser install |
| docker-build | 15 | Two Docker images + smoke test |
| security-scan | 10 | pip-audit + npm audit + Trivy |
| title-lint | 2 | Simple regex check |
| size-label | 2 | Git diff + label API |
| CodeQL | 30 | Deep static analysis |
| dependency-review | 5 | License + vulnerability check |
| stale | 5 | API operations on stale items |

## Secrets Required

| Secret | Purpose | Workflow | Value |
|--------|---------|----------|-------|
| `DATABASE_URL` | Migration + tests | CI, Rollback | Real connection string (staging/prod) |
| `SECRET_KEY` | Backend test env | CI | Mock: `ci-test-secret-key-not-for-production` |
| `LLM_API_KEY` | Backend test env | CI | Mock: `ci-mock-key` |
| `GITHUB_TOKEN` | Container registry + PR operations | Rollback, PR Checks | Auto-provided by GitHub |

> ⚠️ CI test secrets (`SECRET_KEY`, `LLM_API_KEY`) use mock values — never store real credentials in CI env variables.

## PR Merge Strategy

| Strategy | When to use |
|----------|------------|
| **Squash and merge** | Default — keeps main history clean, one commit per feature |
| **Rebase and merge** | For multi-commit feature branches that need atomic history preserved |
| **Merge commit** | Reserved for large features spanning multiple PRs |

## Rollback Procedure

1. Trigger the **Rollback** workflow from GitHub Actions → `workflow_dispatch`
2. Select the environment (`staging` or `production`)
3. Provide a target tag or commit SHA, or leave blank for auto-detect (previous tag)
4. Type `ROLLBACK` to confirm
5. The workflow will:
   - Downgrade the database by 1 migration
   - Build and push rollback Docker images to GHCR
   - Output the image tags for deployment
6. Update your deployment to the rollback image tags

## Stale Management

| Item | Stale after | Closed after |
|------|------------|--------------|
| PR | 14 days inactive | +7 days (21 total) |
| Issue | 60 days inactive | +14 days (74 total) |

Exempt labels: `keep-open`, `bug`, `security`, `epic`

## Getting Started

1. **Create required labels** in GitHub repo settings:
   - `size/XS`, `size/S`, `size/M`, `size/L`, `size/XL`
   - `stale`, `keep-open`, `epic`, `security`

2. **Configure branch protection** in Settings → Rulesets:
   - Target: `main`, `master`
   - Check all jobs from the required status checks table above

3. **Add secrets** in Settings → Secrets and variables → Actions:
   - `DATABASE_URL` (for migration tests — use staging/prod connection)
   - No real secrets needed for CI; mock values are baked in

4. **Enable CodeQL** in Settings → Code security → Code scanning
   - Already configured via `codeql.yml`; results appear in Security tab
