# AGENTS.md

## Project Overview

The blog and events site of the Craft & Code Club community
(<https://craftcodeclub.io>), a software craftsmanship community. It is a
statically exported site whose content is Markdown and YAML kept in the
repository. Site content and most code comments are in Portuguese.

### Tech Stack

- Next.js 16 (App Router, `output: "export"`) and React 19
- TypeScript (strict), import alias `@/*` for `src/*`
- Tailwind CSS 4 and `next-themes`
- `gray-matter`, `unified` (remark/rehype), `js-yaml`, Zod, Mermaid
- Playwright (e2e), ESLint
- npm; deployed to Cloudflare Pages by GitHub Actions

### Features

- Blog with pagination and topics
- Events: upcoming, past and detail pages, calendar links, an `.ics` feed and
  `/api/events/future`
- Book club, support ("apoiar") and Discord join pages
- SEO metadata, sitemap and structured data
- Light and dark themes, focus mode

## Commands

```bash
npm ci                    # install
npm run dev               # dev server at http://localhost:3000
npm run lint              # ESLint (next build does not lint)
npm run build             # static export to out/

npx playwright install chromium   # once, before the first e2e run
npm run test:e2e                  # all e2e tests; starts the dev server if needed
npx playwright test tests/e2e/seo.spec.ts   # one spec

npx tsx scripts/validate-roadmap.ts         # validate _content/roadmap/dsa.yml
```

CI does not run the e2e tests, so run them locally.

## Project Structure

```text
_content/            # events/, posts/, tags/ (Markdown) and roadmap/ (YAML)
docs/                # Project documentation
public/              # Static assets, _redirects, robots.txt
scripts/             # IndexNow notification, roadmap validation
src/
  app/               # Routes
  assets/            # CSS for code blocks
  components/        # UI components
  lib/               # One module per capability: loading, validation, rules
tests/e2e/           # Playwright tests
```

The roadmap is served by <https://dsa.craftcodeclub.io> (see
`public/_redirects`); no route here renders `_content/roadmap/`.

## Architecture & Code Style

- ESLint (`eslint.config.mjs`) and strict TypeScript are the style checks.
- Keep routes thin, put rules in `src/lib` by capability and keep
  dependencies one-way (`app` → `components` and `lib`; `components` → `lib`).
  Everything must work as a static export. Use the
  [`project-architecture`](.claude/skills/project-architecture/SKILL.md) skill.
- Invalid content must fail the build, not disappear from the site.
- Apply SOLID principles pragmatically; do not add layers or abstractions
  without a second use.
- Aim for WCAG AA: semantic HTML, keyboard access, alt text and enough
  contrast.

## Session Workflow

For work of 3 or more tasks or with open questions, use the
[`session-workflow`](.claude/skills/session-workflow/SKILL.md) skill. It keeps
the plan, progress, questions and technical debt in
`.tmp/session-workflows/` (never committed), so any agent can resume. Clarify
doubts and get the plan approved before writing code. Never make a breaking
change without the user's approval, report bugs instead of fixing them,
register off-path technical debt, and document what you implement under
`docs/`. Small, unambiguous changes skip this workflow.

## Agent Skills

Use the applicable skills under `.claude/skills/`:

- [`project-architecture`](.claude/skills/project-architecture/SKILL.md) when
  adding features or deciding where code goes.
- [`session-workflow`](.claude/skills/session-workflow/SKILL.md) when
  starting or resuming a session, recording questions and gaps, or planning.
- [`events-creator`](.claude/skills/events-creator/SKILL.md) to create or
  update events.
- [`validacao-visual`](.claude/skills/validacao-visual/SKILL.md) to check a
  rendered page visually.
- [`npm-vulnerabilities-manager`](.claude/skills/npm-vulnerabilities-manager/SKILL.md)
  for npm advisories and overrides.
- [`git-commit`](.claude/skills/git-commit/SKILL.md) for commit conventions.
- [`pr-watch`](.claude/skills/pr-watch/SKILL.md) for pull request follow-up.
- [`grilling`](.claude/skills/grilling/SKILL.md) (or `/grill-me`) to
  stress-test a plan or design.

Plugins enabled in `.claude/settings.json` add more skills:

- `ponytail` for the smallest change that solves the task, and code reviews.
- `caveman` for terse replies.
- `impeccable` for UI design, critique and polish.
- `web-quality-skills` for accessibility, performance, Core Web Vitals and SEO.

## Boundaries

- **ALWAYS** follow the [Session Workflow](#session-workflow) when it applies.
  **NEVER** start implementing that work without an approved plan.
- **ALWAYS** keep commits atomic and self-contained.
- **NEVER** commit untested code: run lint, build and the relevant e2e tests.
- **ALWAYS** add or update Playwright e2e tests for new features and bug fixes.
- **NEVER** remove a failing test to hide a failure. **ALWAYS** investigate
  and fix the cause.
- **ALWAYS** document every new or changed feature before committing:
  - Put technical or usage detail (routes, content fields, configuration,
    setup) under `docs/`, linked from `README.md`.
  - Update `AGENTS.md` only when the stack, commands, architecture or
    conventions for contributors change.
- **NEVER** commit secrets; **ALWAYS** use environment variables or a secure
  secret store.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
