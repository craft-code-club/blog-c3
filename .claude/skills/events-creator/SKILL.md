---
name: events-creator
description: Create or update Craft Code Club events (_content/events/*.md) interactively. Works with all details passed on invocation ("/events-creator <details>") or with none ("/events-creator"), in which case it asks for each detail one by one. Infers the event's family at runtime from the events already created (events whose filenames share a prefix, such as a book club series), aligns fields with that family, picks a url-friendly filename and lints the result. Use whenever the user wants a new event, an event announcement, a book club session, a live, a roundtable or a deep dive added to the site, or mentions event frontmatter, banners, speakers or event filenames, even without naming the skill.
---

# events-creator

Creates an event in `_content/events/<slug>.md`. The file becomes the page `/events/<slug>`, the card in the event list, the calendar invite and the Discord bot entry, so the filename and fields must be consistent with the events already published.

Talk to the user in the language they use (usually Portuguese). The event content itself (title, description, body) is always written in Portuguese, because the site and the community are Portuguese-speaking.

References (read when needed):
- `references/fields.md`: every field, format, explanation and examples. Use it to **explain** each field when you ask for it.
- `scripts/lint-event.mjs`: deterministic lint (Node, no dependencies).
- `docs/events.md`: official format documentation, when in doubt.

## Workflow

### 1. Read what the user passed

The arguments may contain everything, something, or nothing.

- With details: extract everything you can (title, topic, date, time, description, speakers, links, banner, tags, body) and show a short summary of what you understood, saying what is still missing. Do not invent values: a field only counts as provided if the user said it.
- With nothing: start at the first field in section 3.

### 2. Detect the family early

As soon as there is a title, topic or filename, list `_content/events/` and infer the family from what is there. There is no fixed list of families: new series appear over time, so always derive it from the existing files. An event belongs to another event's family when their filenames start with the same prefix (ignoring the trailing number/part), like `book-club-ddia-chapter-1`, `-6` and `-7-part1`. Run `node .claude/skills/events-creator/scripts/lint-event.mjs --family=<candidate-slug>` from the repo root (the candidate can be a rough guess such as `book-club-ddia-chapter-9`) to get the inferred family, its filename convention and its most recent events; also compare titles yourself, since the script only sees filenames. If there is a family, read its 2 or 3 most recent events (by `date`) and extract the pattern: fields present, constant values (`time`, `location`, `type`, `banner`, `tags`, `registrationLink`), title and `youtubeTitle` format, and whether it has a body. That pattern is used to suggest values and to drive the family follow-ups.

If it is unclear whether the event belongs to a family ("is this another DDIA chapter 9 part?"), ask.

### 3. Fill in the fields one by one

Order: `title`, `description`, `date`, `time`, `location`, `type`, `isLive`, `openSession`, `youtubeTitle`, `banner`, `registrationLink`, `recordingLink`, `postLink`, `excalidrawLink`, `speakers`, `tags`, body. Never ask for or write `sessionLink` (the Zoom/Meet room URL): the repository is public and the frontmatter is copied into `/api/events/future`, so the room URL would be exposed. If the user offers one, explain that and suggest sharing it in the community on the day of the event; the lint rejects it.

**Field already provided:** use it and validate format and limits (title ~60 characters, description ~350 to 400, `YYYY-MM-DD`, `HH:MM-HH:MM`). If it is outside the limits, say so and propose an adjusted version.

**Field missing:** ask **one at a time**: ask, stop, wait for the answer, only then move to the next. Each question has:
1. the field name and what it is, in plain language, and where it shows up on the site;
2. 1 to 3 examples (from the family when there is one, otherwise from `references/fields.md`);
3. the family's usual value as a suggestion, when there is one ("the latest DDIA events use `20:00-21:30`; use that?");
4. a clear note that the user can answer "none" when the field is optional.

Before treating a field as non-existent, confirm once ("confirm there is no `recordingLink` yet?"). For future events it is normal not to have `recordingLink`, `postLink` or `excalidrawLink`; a quick confirmation is enough.

**Time without an end:** the `time` field is always a range (`HH:MM-HH:MM`). When the user gives only a start time ("às 20:00"), assume a default duration of **1h30m** (so `20:00` becomes `20:00-21:30`) and confirm it in the same turn: "Assumi 1h30 de duração, ou seja `20:00-21:30`. É isso mesmo, ou termina a outra hora?". Do not write the end time until the user confirms or gives another one. Keep this even when the family usually uses another duration: mention the family's usual range as an alternative in the same question, but 1h30m stays the proposed default.

**Family follow-up** (the point that matters most for keeping the catalog consistent): when the event has a family and something departs from its pattern, warn and suggest. Cases:
- the user gave a value different from the usual one (another `time`, another `banner`, a title outside the `Book Club DDIA: Capítulo N. ...` format);
- the user did not give a field the family usually has (for example `tags`, `isLive`, `youtubeTitle`, body), including when they answered "none".

Warning format: say what diverges, show how the family does it (with a real example from a recent event) and give a ready-made suggestion. The user decides. If they decline, respect it: do not insist, do not include the field, and keep the warning code (for example `family-missing-tags`) to pass to the lint with `--allow` so the warning does not repeat.

**A field that was not provided or was declined does not appear in the file.** No `field: ""`, `[]` or placeholders: an empty field says nothing and the lint rejects it.

**Body:** ask whether there is more to say than fits in the description (topics, agenda, prerequisites, speaker bio). Rules and the recent pattern are in `references/fields.md`. Write it in Portuguese, without `#`, without relative dates.

### 4. Filename (always the last question)

The filename without `.md` is the slug, and the slug is the public URL `/events/<slug>`. So it must be url-friendly: only lowercase letters, digits and hyphens, with no accents, spaces, `_` or repeated hyphens.

Offer 2 or 3 options, with one recommended, and let the user pick or write another:
- **Follow the family:** continue the numbering (`book-club-ddia-chapter-9-part1` if the last one was `...-8-part3`), using the family's convention for parts.
- **New, based on the title:** slug of the title (lowercase, no accents, words joined by `-`), with the prefix other similar events already use (look at the existing filenames; do not invent a prefix if none fits). A brand-new series is fine: the user can start a family by picking a short, stable prefix, and later events will then follow it.
- **Free:** whatever the user types, normalized if needed (show the normalization and ask for confirmation).

Before accepting, check that the file does not exist yet (if it does, ask whether it is an update).

### 5. Write the file

Always write to `_content/events/<slug>.md` (never another folder). Frontmatter in the order from `references/fields.md`, strings in double quotes, dates and times quoted, `registrationLink: "{{discord-link}}"` for Zoom/Discord events, YAML lists (`tags:` + `  - "x"`). Body, if any, after a blank line following the closing `---`.

Banners live in `public/events/<file>`. If the user names a banner that does not exist yet, warn that the file must be added to that folder (do not invent it).

### 6. Lint (required before declaring it done)

1. Run the script from the repo root:
   `node .claude/skills/events-creator/scripts/lint-event.mjs _content/events/<slug>.md`
   adding `--allow=<codes>` with the family warnings the user already declined.
2. **Errors** (exit 1): fix them yourself and run again until there are none. They cover a non url-friendly slug, missing required fields, empty fields, unknown fields, malformed YAML, `date`/`time` formats, invalid `speakers`/`tags`/links, `sessionLink`, and a body with `#` or `<!-- -->`.
3. **Warnings**: not blocking, but show them to the user with the suggestion and let them decide (it is the same follow-up as in section 3, caught deterministically). If they accept, apply it and run again; if they decline, pass the code with `--allow`. This includes `family-slug` (the filename does not follow the family's usual prefix): it is a warning, not an error, because a filename that starts a brand-new series (e.g. `book-club-clean-code-chapter-1`) looks like a mismatch of the broader family. Ask whether it is a new series; if so, accept it with `--allow=family-slug`.
4. Manual checklist (the script cannot see this):
   - [ ] text in correct Portuguese, with accents, and the description does not repeat the title;
   - [ ] description between ~350 and 400 characters and says what will be learned;
   - [ ] `youtubeTitle` follows the family format (if present);
   - [ ] banner exists in `public/events/` (or the user knows it is missing);
   - [ ] links are real and complete; no empty field or placeholder;
   - [ ] body (if any) adds value and does not repeat date/time/location/speakers.

5. Run the [`seo-check`](../seo-check/SKILL.md) skill on the event.

Finish with: the file path, the lint result, and one line with the warnings accepted/declined. Do not commit unless asked.

## Updating an existing event

If the user wants to change an event (for example add `recordingLink` after the session), read the file, change only what was asked, and run the lint (section 6). Do not rewrite the rest.
