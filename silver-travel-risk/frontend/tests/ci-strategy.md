# Frontend CI Test Strategy

## Overview

Three-tier testing pyramid: unit → component → E2E, running on every push.

## Test Tiers

| Tier | Runner | Command | CI Stage |
|------|--------|---------|----------|
| Unit + Component | Vitest | `npm test` | `test` |
| Type Check | tsc | `npx tsc --noEmit` | `lint` |
| E2E | Playwright | `npx playwright test` | `e2e` (post-build) |
| Coverage Report | Vitest + v8 | `npm test -- --coverage` | `test` (artifact upload) |

## CI Pipeline (GitHub Actions)

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: "npm" }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm run lint

  test:
    needs: lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: "npm" }
      - run: npm ci
      - run: npm test -- --coverage
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: coverage
          path: coverage/

  e2e:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: "npm" }
      - run: npm ci
      - run: npx playwright install chromium --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

## Coverage Thresholds

| Metric | Minimum |
|--------|---------|
| Lines | 80% |
| Functions | 80% |
| Branches | 75% |
| Statements | 80% |

Excluded: `src/components/ui/**` (shadcn primitives), `**/layout.tsx`, test files, type declarations.

## Local Commands

```bash
# Unit + component tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm test -- --coverage

# E2E tests (ensure dev server is running)
npx playwright test

# E2E with UI
npx playwright test --ui

# Single E2E file
npx playwright test e2e/upload.spec.ts
```

## Test File Convention

- Unit tests: `src/**/__tests__/*.test.{ts,tsx}`
- E2E tests: `e2e/*.spec.ts`
- Test utilities: `src/tests/utils/`
- Mock server: `src/tests/mocks/`

## Pre-commit Hook

```bash
# .husky/pre-commit
npm test -- --run
npx tsc --noEmit
```
