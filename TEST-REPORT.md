# Test Report

**Run date:** 2026-12-11

## Backend tests

Command:

```powershell
cd backend
npm test
```

Result: **Passed**

- Test suites: 4 passed, 4 total
- Tests: 38 passed, 38 total
- Snapshots: 0

## Frontend production build

Command:

```powershell
cd frontend
npm run build
```

Result: **Passed**

- Vite production build completed successfully.
- 2,316 modules transformed.

## Frontend lint

Command:

```powershell
cd frontend
npm run lint
```

Result: **Completed with warnings**

Oxlint exited successfully and reported 17 React warnings: 11 `set-state-in-effect`, 5 `exhaustive-deps`, and 1 `only-export-components`. These warnings are not build failures and remain to be reviewed.
