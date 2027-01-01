# Template: `.tmp/session-workflows/<session-id>.TechnicalDebt.md`

Only off-path debt goes here; on-path debt is fixed in the task and not
recorded. IDs are never reused.
Status: `open` / `decided: <decision>`. Update the status as soon as the user decides.

```markdown
# Technical debt - <session-id>

## TD1 - Order totals are recomputed in three places

**Status:** open
**Where:** `src/.../create-order-handler`, `reprice-handler`, `revenue-query`
**What:** The same total calculation is copied three times, with different tax rounding.
**Why it is debt:** A rule change needs three edits and the copies already disagree.
**Risk if left:** Inconsistent totals between order, repricing and reports.
**Proposed solution:** Extract an `OrderTotal` value object and use it in all three; test the rounding cases.
**Effort:** About half a day, no contract change.
**Found during:** T5
**Why not fixed now:** The new feature only reads the total from one copy.
```
