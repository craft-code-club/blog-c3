---
name: git-commit
description: "Create high-quality git commits that follow the Conventional Commits specification. Inspect the working tree, split changes into logical commits, stage precisely, and write well-formed conventional commit messages (type(scope): subject, body, footers). Use when the user asks to commit, craft a commit message, stage changes, split work into multiple commits, mentions \"/commit\"."
license: MIT
allowed-tools: Bash
---

# Git Commit

Produce commits that are easy to review, safe to ship, and machine-readable. Every commit follows the Conventional Commits 1.0.0 specification, whose goal is to support Semantic Versioning: the type signals the kind of change, so tools (or people) can derive version bumps and changelogs from the history. This skill covers the full workflow: inspect, decide boundaries, stage precisely, review, then write the message and commit.

## When to Use

- The user asks to commit changes or stage work.
- The user asks you to craft or fix a commit message.
- Changes need to be split into multiple logical commits.
- The user wants messages that support Semantic Versioning (version bumps / changelog).

## When Not to Use

- Authoring pull request descriptions or release notes (commit-level only).
- Non-git version control systems.
- Rewriting already-published history (that requires explicit user confirmation and is out of scope here).

## Inputs (ask only if missing)

| Input                              | Required | Default if unspecified                            |
| ---------------------------------- | -------- | ------------------------------------------------- |
| Single commit or multiple commits? | No       | Multiple small commits when changes are unrelated |
| Required or preferred scope(s)     | No       | Scope is optional; add one when it adds clarity   |
| Max subject length override        | No       | 50–72 characters                                  |
| GitHub issue number                | **Yes**  | None: always ask (see GitHub Issue)               |

## GitHub Issue

**Always** ask for the GitHub issue before committing, unless the user already gave it for this
work. Also ask whether the commit resolves the issue or only relates to it. Never guess or invent a
number. If the user says there is no issue, commit without the footer.

Add it as a footer, using GitHub's keywords:

| Case                          | Footer        | Effect                                          |
| ----------------------------- | ------------- | ----------------------------------------------- |
| Finishes a feature or task    | `Closes #123` | Closes the issue when merged into `main`        |
| Fixes a bug                   | `Fixes #123`  | Closes the issue when merged into `main`        |
| Answers a question or request | `Resolves #123` | Closes the issue when merged into `main`      |
| Partial or related work       | `Refs #123`   | Links the commit and leaves the issue open      |

- Repeat the keyword for each issue: `Closes #12, closes #15`.
- For an issue in another repository: `Closes owner/repo#123`.
- When one issue takes several commits, use `Refs` on all but the last one.

## Commit Message Format

Conventional Commits structure:

```
<type>(<scope>): <short subject>

<body>

<footer(s)>
```

Rules:

- **Header** is `<type>(<scope>): <short subject>`.
  - `type` MUST be one of the types in the Type Reference section below.
  - `scope` is OPTIONAL, a noun in parentheses describing the affected area, e.g. `fix(parser):`.
  - `subject` is in present/imperative tense, lowercase first letter, **no trailing period**.
  - Keep the subject to **72 characters or fewer** (aim for the 50–72 range for descriptive subjects). A shorter subject-only commit is fine when it fully conveys the change.
- **Body** is OPTIONAL and begins **one blank line** after the subject.
  - Add a body only when the subject cannot fully describe the change.
  - Wrap body lines at **100 characters**.
  - Explain **why** the change was made, not an implementation diary.
  - Use bullet points or short paragraphs only for complex or multi-part changes.
- **Footer(s)** are OPTIONAL and begin one blank line after the body.
  - Use for breaking changes (`BREAKING CHANGE: ...`) or to reference the GitHub issue (e.g. `Closes #123`, see GitHub Issue).
  - Footer tokens use `-` in place of spaces (e.g. `Reviewed-by:`), except `BREAKING CHANGE`.

## Type Reference

`type` MUST be one of the following:

| Type       | Use when                                                            |
| ---------- | ------------------------------------------------------------------- |
| `feat`     | Introducing a new feature                                           |
| `fix`      | Fixing a bug                                                        |
| `refactor` | Restructuring code without changing behavior (not a fix or feature) |
| `perf`     | Improving performance                                               |
| `docs`     | Documentation-only changes                                          |
| `build`    | Build system or dependency changes (mention old → new versions)     |
| `style`    | Formatting/whitespace only, no behavior change                      |
| `test`     | Adding or changing tests only                                       |
| `ci`       | CI/CD configuration or script changes                               |
| `chore`    | Maintenance that doesn't touch src or tests                         |
| `ai`       | Changes to AI tooling: skills, agent instructions (AGENTS.md, CLAUDE.md), prompts, harness config |
| `merge`    | Merging a branch into another branch                                |
| `revert`   | Reverting a previous commit                                         |

> Casing: any casing is technically valid, but be consistent, use lowercase types.
> If a change fits more than one type, split it into multiple commits.

## Breaking Changes

A breaking change triggers a **major** version bump regardless of type. Indicate it in either (or both) of these ways:

1. Append `!` after the type/scope: `feat(api)!: drop support for Node 6`
2. Add a footer (token MUST be uppercase):

```
feat: allow config object to extend other configs

BREAKING CHANGE: `extends` key is now used for extending other config files
```

If `!` is used, the `BREAKING CHANGE:` footer MAY be omitted and the subject describes the break.

## AI Work

Two independent rules. A commit can trigger one, both, or neither.

**1. AI signature: required on every commit an agent generates.** Whenever an agent writes or
co-writes the commit (the code, the message, or both), whatever the type (`feat`, `fix`, `docs`,
`ai`, ...), add a footer trailer naming the tool and model. This keeps the history honest about
what was machine-made, and the `ai` type does not replace it.

- Prefer `Assisted-by: <Tool> <model>`; it keeps human authorship intact.
- Use `Co-Authored-By: <Name> <email>` when the user, project or environment asks for it, and
  follow any attribution line the environment mandates.
- Never omit it because the change is small or the type is not `ai`.

**2. The `ai` type: only for changes to AI tooling.** Skills, AGENTS.md/CLAUDE.md, prompts and
harness config shape how an agent behaves; they are not product features, so use `ai` instead of
`feat`/`fix`. Use the scope for the artifact, e.g. `ai(git-commit): add AI work section`.

```
# Agent-generated product fix: real type, signature required
fix(parser): handle empty input without throwing

Assisted-by: Claude claude-sonnet-5-5

# Human-written edit to a skill: `ai` type, no signature needed
ai(git-commit): clarify scope examples

# Agent-generated edit to a skill: both
ai(git-commit): add AI work section

Assisted-by: Claude claude-sonnet-5-5
```

## Workflow

1. **Inspect the working tree before staging.**
   - `git status` (or `git status --porcelain` for machine-readable output).
   - Analyze the diff to decide type/scope: use the staged diff when files are already staged, otherwise the working-tree diff.
     ```bash
     # If files are staged, use the staged diff
     git diff --staged

     # If nothing staged, use the working tree diff
     git diff
     ```
   - For large diffs use `git diff --stat` first.
2. **Decide commit boundaries (split when needed).**
   - Split by: feature vs. refactor, backend vs. frontend, formatting vs. logic, tests vs. prod code, dependency bumps vs. behavior changes.
   - If unrelated changes are mixed in one file, plan to use patch staging.
3. **Stage only what belongs in the next commit.**
   ```bash
   # Stage specific files
   git add path/to/file1 path/to/file2

   # Stage by pattern
   git add "src/components/*"

   # Patch staging for mixed changes
   git add -p
   ```
   - **Never stage or commit secrets** (`.env`, `credentials.json`, private keys, tokens).
   - Unstage a hunk/file with `git restore --staged -p` or `git restore --staged <path>`.
4. **Review what will actually be committed.**
   - `git diff --cached`.
   - Sanity checks: no secrets/tokens, no stray debug logging, no unrelated formatting churn.
5. **Describe the staged change in 1–2 sentences** (what + why) before writing the message.
   - If you can't describe it cleanly, the commit is too big or mixed, return to step 2.
6. **Write and execute the commit** following the format above.
   - Choose the type deliberately (it signals the kind of change and the SemVer impact).
   - Single-line subject (human-written commit only):
     ```bash
     git commit -m "<type>(<scope>): <subject>"
     ```
   - Single-line subject by an agent: a second `-m` becomes a separate paragraph, so the AI
     signature lands in the footer:
     ```bash
     git commit -m "<type>(<scope>): <subject>" -m "Assisted-by: <Tool> <model>"
     ```
   - Multi-line with body/footer, use a heredoc (or `git commit -v` in an editor). For agent
     commits, put the AI signature in `<footer(s)>`:
     ```bash
     git commit -m "$(cat <<'EOF'
     <type>(<scope>): <subject>

     <body>

     <footer(s)>
     EOF
     )"
     ```
7. **Run the smallest relevant verification** (fastest meaningful unit test, lint, or build).
8. **Repeat** for the next commit until the working tree is clean.

## Examples

Subject-only:

```
docs: correct spelling of CHANGELOG
```

With scope:

```
feat(lang): add polish language
```

Breaking change with `!`:

```
feat(api)!: send an email to the customer when a product is shipped
```

Body + footers:

```
fix: prevent racing of requests

Introduce a request ID and a reference to the latest request. Dismiss incoming
responses other than from the latest request.

Reviewed-by: Z
Fixes #123
```

Dependency bump (mention versions):

```
build(deps): bump eslint from 8.57.0 to 9.0.0
```

## Validation

- [ ] Header matches `type(scope): subject`; type is from the reference table.
- [ ] Subject is ≤72 chars (aim for 50–72 when descriptive), present tense, lowercase first letter, no trailing period.
- [ ] Body (if any) is separated by a blank line, wrapped at 100 chars, explains _why_.
- [ ] Breaking changes use `!` and/or an uppercase `BREAKING CHANGE:` footer.
- [ ] The GitHub issue was asked for, and its footer uses the right keyword (or there is no issue).
- [ ] `git diff --cached` contains only intended, logically-scoped changes (no secrets/debug/churn).
- [ ] Every agent-generated commit carries an `Assisted-by:` (or required `Co-Authored-By:`) footer, whatever its type.
- [ ] AI-tooling changes use `ai` instead of `feat`/`fix`.
- [ ] The chosen type reflects the intended SemVer impact.

## Common Pitfalls

| Pitfall                                    | Solution                                                   |
| ------------------------------------------ | ---------------------------------------------------------- |
| Mixed unrelated changes in one commit      | Split with `git add -p`; one logical change per commit     |
| Subject capitalized or ends with a period  | Lowercase the first letter; drop the trailing period       |
| Wrong type (e.g. `refactor` for a bug fix) | Match the type to intent; it controls the version bump     |
| Skipping the AI signature on a non-`ai` commit | Sign every agent-generated commit; `ai` is about the subject, not the author |
| Using `feat`/`fix` for skill or AGENTS.md edits | Use `ai`; reserve `feat`/`fix` for product behavior       |
| Breaking change not flagged                | Add `!` and/or `BREAKING CHANGE:` footer so it bumps major |
| `BREAKING CHANGE` written in lowercase     | The footer token MUST be uppercase                         |
| Body used as an implementation diary       | Explain _why_, not a step-by-step of what changed          |
| Committing secrets or debug logs           | Review `git diff --cached` before every commit             |

## Git Safety Protocol

- **NEVER** update git config.
- **NEVER** run destructive commands (`--force`, `git reset --hard`) without an explicit request.
- **NEVER** skip hooks (`--no-verify`) unless the user explicitly asks.
- **NEVER** force-push to `main`/`master`.
- If a commit fails due to hooks, fix the issue and create a **new** commit, don't amend published history.
