# Template: `.tmp/session-workflows/<session-id>.Plan.md`

```markdown
# Plan - <session-id>

**Goal:** <one sentence>
**Approval:** pending | approved on <date>
**Last stopped at:** <task ID or agent activity, and what was happening>

## Stage 1 - <name>

| ID | Description | Depends on | Status |
| --- | --- | --- | --- |
| T1 | Create solution and projects | none | done |
| T2 | Configure analyzers | T1 | in progress |
| T3 | Add health endpoint and document it in `docs/health.md` | T1 | blocked by Q2 |

Parallel groups: {T2, T3}

## Stage 2 - <name> (starts after all Stage 1 tasks are done)

| ID | Description | Depends on | Status |
| --- | --- | --- | --- |
| T4 | ... | T2, T3 | todo |

Parallel groups: none

## Decisions

Implementation decisions taken during the session. Add a row when decided; set `implemented` when the code reflects it.

| ID | Decision | Why | Affects tasks | Status |
| --- | --- | --- | --- | --- |
| D1 | Use a value object for `OrderTotal` | Rounding rules live in one place | T4 | implemented |
| D2 | Map domain errors in a single middleware | Keeps handlers free of HTTP | T5, T6 | pending |
```

Task status: `todo` / `in progress` / `done` / `blocked by Q<n>`.
Decision status: `pending` / `implemented` / `dropped`. IDs are never reused.

Update this file as you work: mark a task `done` the moment it is implemented and documented, and a decision `implemented` the moment its code is done.

A decision is a choice that shapes the implementation and is tracked to completion here. A choice made without asking the user that the docs did not cover is an assumption: it goes in Assumptions.md only, and the decision row says `see A<n>` instead of repeating it.
