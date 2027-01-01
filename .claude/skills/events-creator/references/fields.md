# Frontmatter fields

Source of truth: `docs/events.md` and `src/lib/events.ts`. This table is for **explaining each field to the user** when you ask for it, in the order the fields are asked and appear in the file.

When asking, show: what it is, where it appears, 1 to 3 examples (from the event's family, if any) and the option to omit it.

Field values (titles, descriptions, examples) are Portuguese because the event content is Portuguese. Example values below are illustrations only: the usual value for a given event (time, banner, tags, ...) comes from its family's recent events, never from this file.

| Field | Required | Format | What it is / where it appears | Examples |
|---|---|---|---|---|
| `title` | yes | text, ~60 characters | Event title: page h1, cards and link shares. | `"Book Club DDIA: Capítulo 9. Consistência e Consenso - Parte 1"`, `"Clube do Livro: Encurtador de URLs"`, `"Arrays"` |
| `description` | yes | text, ~350 to 400 characters | Summary: cards, meta description (SEO) and calendar invite; on the detail page only when there is no body. | `"Vamos abrir o Capítulo 7, 'Sharding': a diferença entre sharding e replicação, ..."` |
| `date` | yes | `"YYYY-MM-DD"` in quotes | Event day. | `"2026-12-14"` |
| `time` | yes | `"HH:MM-HH:MM"`, Brazil time zone (UTC-03) | Start and end. If only the start is given, propose 1h30m (e.g. `20:00` -> `20:00-21:30`) and ask the user to confirm. | `"20:00-21:30"` (DDIA), `"21:00-22:30"` (book-sd), `"20:00-22:00"` (lives) |
| `location` | yes | text | Location shown on the card. | `"Online via Zoom"`, `"Online via YouTube"` |
| `type` | yes | text | Event type. | `"online"`, `"hybrid"` |
| `isLive` | no | `true`/`false` | Automation only (Discord bot): `true` schedules the YouTube live when there is no `recordingLink`. | `true` |
| `openSession` | no | `true`/`false` | Automation only: `true` publishes the `sessionLink` in Discord notifications for everyone. Omitted = moderators only. | `true` |
| `youtubeTitle` | no | text | Automation only: title used for the YouTube live (falls back to `title`). | `"Clube do Livro DDIA: Capítulo 8 - Transações - Parte 3"` |
| `banner` | no | file name | Image in `public/events/`; also the link preview image. | `"book-club-ddia.png"` |
| `image` | no | path in `public/` or URL | Overrides the link preview image (wins over `banner`). PNG/JPEG up to 300 KB. | `"/events/minha-capa.png"` |
| `registrationLink` | no | `"{{discord-link}}"` or URL | Participation button. Zoom/Discord: `"{{discord-link}}"`. YouTube live: the live URL. | `"{{discord-link}}"` |
| `recordingLink` | no | URL | Recording or live (YouTube). Future events do not have it yet. | `"https://www.youtube.com/watch?v=XXXXXXXXXXX"` |
| `postLink` | no | URL | Related blog post ("Ler Artigo" button). | `"https://craftcodeclub.io/posts/ddia-trade-offs-arquitetura-de-sistemas"` |
| `excalidrawLink` | no | URL | Excalidraw board ("Abrir Excalidraw" button). | `"https://link.excalidraw.com/l/XXXX/YYYY"` |
| `speakers` | no | list: name or `{name, link}` | Speakers; with an http(s) `link` the name becomes a link. A `link` without `https://` breaks the build. | `- "Maria Silva"` or `- name: "Edward Ribeiro"` + `link: "https://www.linkedin.com/in/..."` |
| `tags` | no | list of strings | Chips on the card. Reuse tags already used in `_content/events/` (list them with a search) instead of inventing new spellings. | `- "book-club"` `- "ddia"` |

## Key order in the file

`title, description, date, time, location, type, isLive, openSession, youtubeTitle, banner, image, registrationLink, recordingLink, postLink, excalidrawLink, speakers, tags`

## Never in an event file

`sessionLink` (the Zoom/Meet room URL). `docs/events.md` lists it as an automation field, but the repository is public and the frontmatter is copied into `/api/events/future`, so a private room URL would be exposed. The community shares the room link on the day of the event instead.

## Optional body (after the second `---`)

Markdown for the detail page (it replaces the `description` there; the `description` stays required). Useful for a topic list, agenda, prerequisites.

- No `#` (the title is already the h1); use `##`. No relative dates ("na próxima segunda"). No `<!-- -->` (it leaves the page blank; use `[//]: # (note)`).
- Do not repeat title, date, time, location or speaker names.
- Speaker bio goes last, after a bold line `**Sobre o palestrante**` (not a heading).
- `{{discord-link}}` also works in the body, e.g. `[comunidade]({{discord-link}})`.
- Follow the body structure of the family's most recent events when they have one (opening sentence, a `##` section with `**Topic:** explanation` bullets, a closing sentence pointing to the next part are common).

## Field not provided

If the user has no value, **the key does not appear in the file**. Never `field: ""`, `[]` or placeholders.
