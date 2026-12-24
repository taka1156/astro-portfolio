---
name: testing-policy
description: >
  Testing policy for webspaces (apps/* and packages/*). Use when writing or reviewing tests,
  deciding what to test, or adding test files.
---

# Testing Policy

## What to test

- Put logic in pure functions under each package's `src/utils/**` (for example `apps/portfolio/src/utils/**`) and unit-test every file there.
- Do not test `src/constants/**`, `src/types/**`, `.astro` components or config files.
- Test only the exported API. Do not import or assert on private internals.
- Every test must assert something (`expect`). No smoke tests without assertions.

## How

- Import test APIs from `vite-plus/test`, never from `vitest`.
- Colocate: `src/utils/foo.ts` → `src/utils/foo.test.ts`.
- Use `describe` (function name or condition) and `it` (expected behavior in plain English).
- Cover the happy path and edge cases (empty input, missing or broken data).
- For file reads, pass a temporary directory instead of mocking `node:fs`.

## Run

```bash
pnpm test
```
