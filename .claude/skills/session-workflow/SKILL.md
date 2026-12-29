---
name: session-workflow
description: "Run a work session with its state in files under .tmp/session-workflows/ so any agent can resume it: ask before assuming, plan in stages and get approval before coding, stop and ask on breaking changes and bugs, register technical debt, and document what is implemented. Use when starting or resuming a feature, fix or multi-step task of 3 or more tasks or with open questions, before writing code (not for small, unambiguous changes), when creating or updating a plan, or when the user mentions session files, questions, gaps, blocked tasks, breaking changes, bugs, technical debt or documenting implemented work."
license: MIT
---

# Session Workflow

State lives in files, not in chat history, so any agent can stop and resume. Nothing is implemented before the user approves the plan, because silent assumptions are the most expensive mistakes.

Skip this workflow for small, unambiguous work: a request of fewer than 3 tasks, with nothing to ask, no breaking-change or bug risk and nothing worth resuming (a one-line fix, a rename, a quick question). The files cost more than they save there. If such a request turns out larger or unclear, start the workflow then, from section 1, so the git-ignore check runs before any session file is created.

A session is one chat. Its id is a timestamp `yyyyMMddHHmmss` (for example `20261121143005`), generated once when the chat starts with the system clock (`date +%Y%m%d%H%M%S`, or `Get-Date -Format yyyyMMddHHmmss` in PowerShell), never invented, and used for all its files. Create a file only when it has something to record: the Plan always exists, while Questions, Assumptions and TechnicalDebt are created with their first entry. Never create an empty or placeholder file. Read a file's template when you create it or add an entry to it.

Session files are living documents: update each one in the same step as the work it describes, never in a batch at the end. Another agent may resume at any moment, and a stale file misleads more than a missing one.

Session files are local working state and are never committed or staged. They live only in `.tmp/session-workflows/`, relative to the repository root, a self-ignoring folder: it holds its own `.gitignore` with a single line `*`, which also matches the `.gitignore` itself, so git ignores the whole folder on every OS and shell without editing the project's own `.gitignore`. Section 1 creates it.

| File | Purpose | Template |
| --- | --- | --- |
| `.tmp/session-workflows/<session-id>.Plan.md` | Staged plan and progress | [plan](references/templates/plan.md) |
| `.tmp/session-workflows/<session-id>.Questions.md` | Questions, gaps, breaking changes and bugs, with ID, type, severity, status, answer | [questions](references/templates/questions.md) |
| `.tmp/session-workflows/<session-id>.Assumptions.md` | Decisions made **without asking**, in detail | [assumptions](references/templates/assumptions.md) |
| `.tmp/session-workflows/<session-id>.TechnicalDebt.md` | Off-path debt awaiting the user's decision | [technical-debt](references/templates/technical-debt.md) |

## 1. Start of a chat

Before the first write, make sure `.tmp/session-workflows/.gitignore` exists, containing a single line `*` (create it with your Write tool, which creates the parent folders). That is what makes "never commit" hold without asking the user to edit the project's `.gitignore`. Before staging anything, if `git status` lists something under `.tmp/`, do not stage it; fix the folder's `.gitignore` first.

Then list `.tmp/session-workflows/*.Plan.md`. Each belongs to an earlier chat. Ask the user, per session: complete means delete its files?; not complete means finish it first? Never delete without an answer; the files are not in git, so a deletion cannot be recovered. Delete only the session files, never the folder's `.gitignore`, so the folder stays ignored. To resume, reuse the session id, re-read the files that exist and continue from the plan's "Last stopped at" line.

## 2. Before writing code

1. Read all provided documents in full; skimming creates false gaps.
2. Record everything unclear, missing or contradictory as `Q<n>` (`question` or `doc-gap`, severity `normal`), ask, wait, then record each answer.
3. Write the plan: ordered **stages**, each with small tasks (ID, description, dependencies or `none`, status `todo` / `in progress` / `done` / `blocked`). Tasks without mutual dependencies run in parallel; a task starts after all its dependencies are `done`; a stage starts after the earlier stages it depends on are done. Show dependencies and "Parallel groups" explicitly. Add the plan's Decisions table (empty or with the decisions already planned) so recording decisions starts at planning.
4. Show the plan with the assumptions so far and wait for approval.

**Question or assumption?** If you asked the user, it is a `Q`. If you decided without asking (a naming detail, a sensible default, an obvious convention the docs do not cover), it is an `A`. Never both. If unsure the user would accept it, ask.

## 3. While working

### Keep the files alive

After every task or agent activity, update the files below so the next chat can continue even if this one ends abruptly.

| File | Update when |
| --- | --- |
| Plan | A task starts or finishes: set `in progress` / `done` in that same step. A new decision is taken while implementing: add it to the Decisions table as `pending`, set `implemented` once its code is done (`dropped` if abandoned). An answer changes the plan: edit it and say what changed. Always refresh "Last stopped at" |
| Questions | An entry is found: add it. The user answers: record the answer and set `answered` at once. Keep "Affects tasks" in line with the plan |
| Assumptions | Before continuing past a new assumption. When the user disagrees or the code changes: edit the entry so it never describes something no longer true |
| TechnicalDebt | Debt is found: add it. The user decides: set `decided: <decision>` |
| Feature and module docs | In the task that changes the code (see below) |

When you find one of these, act as follows:

| Found | Severity | Action |
| --- | --- | --- |
| Gap in the documentation | normal | `implementation-gap` question |
| **Breaking change**: anything that can break what works today (behaviour, client-facing API, event or message contracts, schema or persisted data, config, env vars, feature flags) | critical | `breaking-change` entry. **Never apply it without the user's explicit approval**; approving the plan is not approval. First look for a non-breaking option and recommend it |
| **Bug** (existing code, or something the plan would reproduce) | critical | `bug` entry. Do not fix or work around it before the user answers; then fix it test-first |
| Technical debt **on the path** (the feature cannot be built correctly without touching it) | none | Fix it now as part of the task. No entry |
| Technical debt **off the path** | none | `TD<n>` entry; do not fix; keep going. When in doubt, register |
| New assumption | none | `A<n>` entry before continuing; if the user disagrees, fix the code and update the entry |

For gaps, breaking changes and bugs, the procedure is the same: stop the affected task and mark it `blocked by Q<n>`; write the entry with the template for its type, with all the detail available; ask the user right away, `critical` entries first; keep unaffected parallel tasks going; record the answer, unblock and resume.

### Document what you implement

Documentation is updated per task, not at the end. A task is not `done` until what it implements is documented in `docs/<capability>.md` (one per business capability) and, for important internal modules, `docs/modules/<module>.md`. No session id in these names; link new files from `README.md`; update the existing file instead of creating a second one; note breaking changes there. What to write and how is in the template: [feature-doc](references/templates/feature-doc.md).

## 4. When the feature is done

First check that the plan reflects reality: no task left `todo` / `in progress` and no decision left `pending` by mistake. Session files are git-ignored, so anything that must outlive the session has to move into tracked project documentation before deletion. Suggest moving assumptions that should outlive the session there. Show any open `TD` entries and offer to move them to a backlog first, because the file is their only record. Then ask once whether to delete the session files, all together (keeping the folder's `.gitignore`); never without approval. Feature documentation is not a session file and is never deleted.
