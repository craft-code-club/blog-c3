'use client';

import type { Event } from '@/lib/events';
import { isEventPast, getEventStartTimestamp, getCurrentTime } from '@/lib/date';
import { useHydrated } from '@/lib/useHydrated';
import EventCard from './EventCard';

interface Props {
  events: Event[];
  /** Epoch ms captured when the page was rendered/built; keeps the first client render equal to the static HTML. */
  buildTime: number;
}

export default function BookClubEventsClient({ events, buildTime }: Props) {
  // Hydrate with the build-time clock, then switch to the real one after mount
  const hydrated = useHydrated();
  const now = hydrated ? getCurrentTime() : buildTime;

  // Next encounters: closest start time first
  const upcoming = events
    .filter(e => !isEventPast(e.date, e.time, now))
    .sort((a, b) => getEventStartTimestamp(a.date, a.time) - getEventStartTimestamp(b.date, b.time));

  // Past encounters: most recent first
  const past = events
    .filter(e => isEventPast(e.date, e.time, now))
    .sort((a, b) => getEventStartTimestamp(b.date, b.time) - getEventStartTimestamp(a.date, a.time));

  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Próximos Encontros</h2>
        {upcoming.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {upcoming.map(event => (
              <EventCard key={event.id} event={event} isPast={false} now={now} />
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-300">
            Nenhum encontro agendado no momento. Fique de olho e entre no Discord para não perder o próximo!
          </p>
        )}
      </section>

      <section>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Encontros Anteriores</h2>
        {past.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {past.map(event => (
              <EventCard key={event.id} event={event} isPast now={now} />
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-300">Ainda não houve encontros. O primeiro está chegando!</p>
        )}
      </section>
    </div>
  );
}
