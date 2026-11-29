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
- `src/components/EventCard.tsx`: optional `now` prop forwarded to the helpers.
- `src/components/BookClubEventsClient.tsx`: required `buildTime` prop. A `useSyncExternalStore` flag (`false` on the server and during hydration, `true` after) chooses between `buildTime` and the real time.
- `src/app/book-clubs/designing-data-intensive-applications/page.tsx`: passes `buildTime={getCurrentTime()}`.

## Timezone of event dates and times

Events are authored in `America/Sao_Paulo` (`EVENT_TIME_ZONE`). The static HTML shows them as authored, labelled "Brasília". After hydration, `EventCard` converts the date and time range to the visitor's timezone (`getVisitorTimeZone()`) and labels it with the zone's short name (for example `GMT+1`). A visitor already in `America/Sao_Paulo` sees no change.

- `src/lib/useHydrated.ts`: `false` on the server and during hydration, `true` after. Shared by `BookClubEventsClient` and `EventCard`.
- `formatEventSchedule(date, time, timeZone)` in `src/lib/date.ts`: returns `dateText`, `timeText` and `zoneLabel`. In `EVENT_TIME_ZONE` the time is the authored string; elsewhere it is computed from the start and end instants (end defaults to start + 1h30m when the event has no end time).

Example: an event authored as `2026-11-30`, `20:00-21:30` shows `30/11/2026 • 20:00-21:30 (Brasília)` in the static HTML, and `30/11/2026 • 23:00-00:30 (GMT)` for a visitor in Europe/Lisbon.

## Not yet applied

`EventsListClient`, `UpcomingEventsHome` and `EventDetailClient` still read the clock during render and can hit the same error. `EventDetailClient` and `events/past/[page]` still show the authored time without conversion.
