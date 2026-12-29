# Template: `.tmp/session-workflows/<session-id>.Questions.md`

```markdown
# Questions - <session-id>

Types: question, doc-gap, implementation-gap, breaking-change, bug.
Severity: critical (breaking-change and bug; blocks the task) / normal.
Status: open / answered. List critical entries first. IDs are never reused.
Keep current: record the answer and set `answered` as soon as the user replies;
keep "Affects tasks" in line with the plan.

| ID | Type | Severity | Status | Question or gap | Answer | Affects tasks |
| --- | --- | --- | --- | --- | --- | --- |
| Q3 | breaking-change | critical | open | `total` renamed in `GET /orders/{id}`. See Q3 below. | | T6 |
| Q1 | question | normal | answered | Which database? | PostgreSQL | T3 |
| Q2 | doc-gap | normal | open | The design doc defines `POST /orders` but not its error responses. Which statuses and codes? | | T5 |
```

## Question, doc-gap and implementation-gap entries

These fit one table row: no section below the table. Write the question so it can be answered without opening the code, and name the doc and section that is silent or contradictory.

- `question`: something only the user can decide (for example "Which database?"). Offer the options you see when there are few.
- `doc-gap`: the provided documents are missing or contradict each other. Say where, for example "`design.md` section 4 says orders are soft-deleted; section 7 says they are removed".
- `implementation-gap`: found while coding, when the docs do not cover a case the code must handle (for example "What happens when stock is 0 during checkout?").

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
