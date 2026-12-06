# Template: `docs/sessions/<session-id>.Questions.md`

```markdown
# Questions - <session-id>

Types: question, doc-gap, implementation-gap, breaking-change, bug.
Severity: critical (breaking-change and bug; blocks the task) / normal.
Status: open / answered. List critical entries first. IDs are never reused.

| ID | Type | Severity | Status | Question or gap | Answer | Affects tasks |
| --- | --- | --- | --- | --- | --- | --- |
| Q3 | breaking-change | critical | open | `total` renamed in `GET /orders/{id}`. See Q3 below. | | T6 |
| Q1 | question | normal | answered | Which database? | PostgreSQL | T3 |
```

## Breaking-change entry (one section per entry, below the table)

```markdown
## Q3 - Breaking change: <title>

**Change:** What would change, precisely.
**Affected:** Every consumer or behaviour that breaks (clients, services, subscribers, stored data, config, jobs) and how you know.
**Before / After:** The contract in each state (payload, schema, event, setting).
**Avoidable?** What forces it, or which option avoids it.
**Options:** A (recommended, non-breaking if one exists), B, C: each with cost and risk.
**Recommendation:** Option and reason.
**Migration and rollback:** Steps consumers take, rollout order, how to revert.
**Blocks:** T6
```

## Bug entry (one section per entry, below the table)

```markdown
## Q4 - Bug: <title>

**Where:** File and method or endpoint.
**Reproduce:** Exact steps or smallest failing input.
**Expected vs actual:** What should happen and what happens.
**Impact:** Who is affected, how often, any bad data already written.
**Root cause:** Why, verified in the code.
**Proposed fix:** A (recommended), B: each with behaviour change and tests needed.
**Changes observable behaviour?** yes / no. If yes, it is also a breaking change and needs the same approval.
**Blocks:** T7
```
