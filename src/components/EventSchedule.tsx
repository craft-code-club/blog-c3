'use client';

import {
  EVENT_TIME_ZONE,
  formatEventSchedule,
  getVisitorTimeZone,
} from '@/lib/date';
import { useHydrated } from '@/lib/useHydrated';

interface Props {
  date: string;
  time: string;
  /** Spell the month out ("30 de novembro de 2026") instead of dd/mm/yyyy. */
  longDate?: boolean;
}

const LONG_DATE: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };

/**
 * Date, time range and zone label of an event, to be placed inside a flex row.
 * The first render (static HTML) shows the authored Brasília time; after
 * hydration it is converted to the visitor's timezone when that differs.
 */
export default function EventSchedule({ date, time, longDate = false }: Props) {
  const hydrated = useHydrated();
  const day = date.slice(0, 10);
  const { dateText, timeText, zoneLabel } = formatEventSchedule(
    day,
    time,
    hydrated ? getVisitorTimeZone() : EVENT_TIME_ZONE,
    longDate ? LONG_DATE : undefined,
  );

  return (
    <>
      <time dateTime={`${day}T${time.split('-')[0]}-03:00`}>{dateText}</time>
      <span>•</span>
      <span>
        {timeText} ({zoneLabel})
      </span>
    </>
  );
}
