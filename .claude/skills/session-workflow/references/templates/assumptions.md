# Template: `.tmp/session-workflows/<session-id>.Assumptions.md`

Decisions made without asking the user. No status: it records what was
decided. Write each so someone who never saw the chat understands it. Add a
mermaid diagram only when it explains better than prose. IDs are never reused.
Keep current: edit the entry if the user disagrees or the code changes; never
leave it describing something no longer true.

````markdown
# Assumptions - <session-id>

## A1 - Error responses use problem details

**Assumed:** Every API error returns an RFC 7807 problem details body.
**Why the docs do not cover it:** The design doc defines success responses only.
**Why this choice:** Framework convention; matches the problem-details response already used in `src/.../health`.
**Alternatives considered:** Custom envelope (extra code, no consumer asks); bare status codes (no detail).
**Impact:** Tasks T5, T6; error middleware, endpoint tests.
**If wrong:** Replace the mapping in the middleware and update endpoint tests; no domain changes.

```mermaid
flowchart LR
    Handler -->|domain error| Mapper[Error mapper] -->|problem details| Client
```
````
