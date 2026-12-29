---
name: project-architecture
description: 'Where code goes and how to shape it in this Next.js static site: thin routes in src/app, UI in src/components, loading and rules in one src/lib module per capability, content in _content. Use whenever adding or moving a page, route, component, content type, frontmatter field or business rule, changing styling or SEO metadata, or when deciding folder structure, even if the user does not mention architecture.'
license: MIT
allowed-tools: Read, Edit, Write, Grep, Glob
---

# Project Architecture

A statically exported Next.js (App Router) site. Content is Markdown and YAML in `_content/`, read at build time. There is no server, database or dependency injection container.

## Layers

| Folder | Holds | May import from |
| --- | --- | --- |
| `src/app/` | Routes: read params, call `lib`, set metadata, compose components | `components`, `lib`, `assets` |
| `src/components/` | UI: rendering and interaction | `components`, `lib` |
| `src/lib/` | One module per capability: loading, parsing, validation, business rules | `lib`, `assets` |

Dependencies go one way. `lib` never imports from `app` or `components`, and `components` never imports from `app`. One existing exception, not to be copied: `SupporterCard` imports the `Supporter` type from `app/apoiar/supporters`.

## Rules

1. **Name by capability.** `events.ts`, `posts.ts`, `topics.ts`, `calendar.ts`; components such as `EventCard` and `PostCard`. No generic `services/`, `utils/` or `helpers/` buckets.
2. **Routes stay thin.** A page or route handler wires things together. A rule that another page could need belongs in `lib`.
3. **Rules live in `lib`.** Sorting, filtering, "is this event past" and URL building are not reimplemented in components; call the `lib` function.
4. **Only `lib` reads `_content/`.** New content access goes in the capability's module.
5. **Invalid content breaks the build.** Throw an error that names the file (see `parseFrontmatter` in `events.ts` and `mountTopics` in `posts.ts`). Use a Zod schema for structured fields. Do not swallow parse or render errors: only a missing file becomes a 404.
6. **One source for shared values.** Site URL and `absoluteUrl` in `site.ts`, the Discord invite and `DISCORD_PAGE_PATH` in `discord.ts`, dates and time zones in `date.ts`, Markdown rendering in `markdown.ts`.
7. **Functions over layers.** Plain exported functions and types. Add an interface or abstraction only when a second implementation exists.

## Static export constraints

`next.config.ts` sets `output: "export"`.

- No runtime server: no request data, server actions, middleware or on-demand rendering.
- Route handlers and generated files declare `export const dynamic = 'force-static'`.
- Every dynamic route implements `generateStaticParams`.
- A new dynamic route also needs a sample URL in `DYNAMIC_ROUTE_SAMPLES` (`tests/e2e/global-setup.ts`), or the e2e setup fails.
- Redirects go in `public/_redirects` (Cloudflare Pages).
- "Now" is fixed at build time. Time-dependent UI follows [hydration-safe time](../../../docs/hydration-safe-time.md).

## Server and client components

Components are server components unless they need state, effects or browser APIs (`'use client'`). A client component cannot pull `fs` into the bundle, so it uses `import type` only from modules that import `fs`, directly or through another module (`events`, `posts`, `topics`, `roadmap`, `seo`, `structured-data`). The page loads the data and passes it as props. Modules such as `date`, `site` and `discord` can be imported normally.

## Components and styling

- Function components only, one per PascalCase file.
- Use `next/link` for internal links and `next/image` for images.
- Tailwind CSS 4 is configured in `src/app/globals.css` (`@theme`, the typography plugin). There is no `tailwind.config.js`.
- Dark mode is the `.dark` class set by `next-themes`; style it with the `dark:` variant.

## SEO

- Set page metadata with the Next.js Metadata API. Shared helpers live in `src/lib/seo.ts`.
- A page that declares its own `openGraph` spreads `OG_DEFAULTS` and sets `images` with `ogImages()`, because Next merges metadata shallowly.
- The layout sets a self-referencing canonical. Redirect and duplicate pages override it.
- Structured data is built in `src/lib/structured-data.ts` and rendered with `JsonLd`.

## Structure

```text
_content/
  events/  posts/  tags/        # Markdown with frontmatter
  roadmap/                      # YAML
src/
  app/
    events/[id]/page.tsx        # route: params, metadata, composition
    api/events/future/route.ts  # static JSON
  components/
    EventCard.tsx
  lib/
    events.ts                   # load, validate, sort, filter
    date.ts                     # time rules
    types/                      # shared schemas (Zod)
```

## Example

A route asks `lib` for data and hands it to a component:

```tsx
// src/app/events/page.tsx (metadata and layout omitted)
import { getEvents } from '@/lib/events';
import { getCurrentTime } from '@/lib/date';
import EventsListClient from '@/components/EventsListClient';

export default async function EventsPage() {
  const { allEvents } = await getEvents();
  return <EventsListClient events={allEvents} pastLimit={6} buildTime={getCurrentTime()} />;
}
```

## Checklist

- [ ] New code is named after its capability and sits in the right layer.
- [ ] Business rules are in `lib`, not in a page or component.
- [ ] Bad content fails the build with the file name in the message.
- [ ] Client components import only types from modules that reach `fs`.
- [ ] Dynamic routes have `generateStaticParams` and an e2e sample URL.
- [ ] New public pages are in `src/app/sitemap.ts`.
- [ ] Behaviour is covered by a Playwright spec in `tests/e2e/`.
