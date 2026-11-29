# Template: `docs/sessions/<session-id>.Plan.md`

```markdown
# Plan - <session-id>

**Goal:** <one sentence>
**Approval:** pending | approved on <date>
**Last stopped at:** <task ID or agent activity, and what was happening>

## Stage 1 - <name>

| ID | Description | Depends on | Status | Parallel |
| --- | --- | --- | --- | --- |
| T1 | Create solution and projects | none | done | no |
| T2 | Configure analyzers | T1 | in progress | yes (with T3) |
| T3 | Add health endpoint and document it in `docs/health.md` | T1 | blocked by Q2 | yes (with T2) |

Parallel groups: {T2, T3}

## Stage 2 - <name> (starts after all Stage 1 tasks are done)

| ID | Description | Depends on | Status | Parallel |
| --- | --- | --- | --- | --- |
| T4 | ... | T2, T3 | todo | no |

Parallel groups: none
```

Status: `todo` / `in progress` / `done` / `blocked by Q<n>`.
