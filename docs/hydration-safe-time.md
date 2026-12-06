# Hydration-safe time in event lists

The site is a static export (`output: "export"`), so pages are rendered once at build time. Components that split events into "upcoming" and "past" depend on the current time; if the client uses its own clock on the first render, the HTML no longer matches and React logs `Minified React error #418`.

## Pattern

```mermaid
flowchart TD
    A[Build: page.tsx calls getCurrentTime] --> B[Pass events and buildTime to the client component]
    B --> C[Server render and hydration use buildTime]
    C --> D[HTML matches, no error 418]
    D --> E[After hydration the client uses the real current time]
    E --> F[Re-render: events that already ended move to past]
```

- `src/lib/date.ts`: `isEventPast`, `isEventToday` and `getTodayInSaoPaulo` accept an optional `now` (epoch ms, default `Date.now()`). `getCurrentTime()` is the single entry point for "now" in render code.
- `src/lib/useHydrated.ts`: `false` on the server and during hydration, `true` after.
- `src/components/EventCard.tsx`: optional `now` prop forwarded to the helpers.
- Client components that classify events by time take a required `buildTime` prop and compute `now = useHydrated() ? getCurrentTime() : buildTime`, then pass `now` to `isEventPast` / `isEventToday` and to `EventCard`:
  - `BookClubEventsClient` (`/book-clubs/designing-data-intensive-applications`)
  - `EventsListClient` (`/events`)
  - `UpcomingEventsHome` (`/`)
  - `EventDetailClient` (`/events/<id>`, the "Acontecendo Hoje!" flag and the next-events cards)
- The server pages (`book-clubs/...`, `events/page.tsx`, `app/page.tsx`, `events/[id]/page.tsx`) pass `buildTime={getCurrentTime()}`.

## Timezone of event dates and times

Events are authored in `America/Sao_Paulo` (`EVENT_TIME_ZONE`). The static HTML shows them as authored, labelled "Brasília". After hydration, the date and time range are converted to the visitor's timezone (`getVisitorTimeZone()`) and labelled with the zone's short name (for example `GMT+1`). A visitor already in `America/Sao_Paulo` sees no change.

- `formatEventSchedule(date, time, timeZone, dateOptions)` in `src/lib/date.ts`: returns `dateText`, `timeText` and `zoneLabel`. In `EVENT_TIME_ZONE` the time is the authored string; elsewhere it is computed from the start and end instants (end defaults to start + 1h30m when the event has no end time). `dateOptions` changes the date format (default `dd/mm/yyyy`).
- `src/components/EventSchedule.tsx`: client component that renders the `<time>`, the time range and the zone label with `useHydrated` and `formatEventSchedule`. Used by `EventCard`, `EventDetailClient` (`longDate`, "30 de novembro de 2026") and the past events list (`events/past/[page]`, a server page that cannot read the visitor's timezone itself).

Example: an event authored as `2026-11-30`, `20:00-21:30` shows `30/11/2026 • 20:00-21:30 (Brasília)` in the static HTML, and `30/11/2026 • 23:00-00:30 (GMT)` for a visitor in Europe/Lisbon.

The "Acontecendo Hoje!" badge follows the displayed zone: `isEventToday(date, time, now, timeZone)` compares the event's day and today in the same zone (São Paulo by default), and `useEventTimeZone()` (`src/lib/useHydrated.ts`) gives the zone to use (authored zone until hydration, the visitor's after). So a Tokyo visitor whose card shows `01/12/2026` is not told the event is today on 30/11.

Google Calendar links and the `.ics` feed use absolute instants (`-03:00`), so they were already correct in every timezone.
