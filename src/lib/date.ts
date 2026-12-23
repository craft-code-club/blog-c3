/** Timezone event dates and times are authored in. */
export const EVENT_TIME_ZONE = 'America/Sao_Paulo';

/** The visitor's IANA timezone. Browser-only value: do not use it in the first render. */
export function getVisitorTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Date and time range of an event as text. In `EVENT_TIME_ZONE` (the default) the
 * time is the string exactly as authored and labelled "Brasília"; in any other
 * zone both are converted from the event's instants and labelled with the
 * zone's short name (e.g. "GMT+1").
 */
export function formatEventSchedule(
  date: string,
  time: string,
  timeZone: string = EVENT_TIME_ZONE,
  dateOptions: Intl.DateTimeFormatOptions = {},
): { dateText: string; timeText: string; zoneLabel: string } {
  const start = getEventStartInstant(date, time);

  const dateText = new Intl.DateTimeFormat('pt-BR', { ...dateOptions, timeZone }).format(start);
  if (timeZone === EVENT_TIME_ZONE) {
    return { dateText, timeText: time, zoneLabel: 'Brasília' };
  }

  const clock = new Intl.DateTimeFormat('pt-BR', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const zoneLabel =
    new Intl.DateTimeFormat('pt-BR', { timeZone, timeZoneName: 'short' })
      .formatToParts(start)
      .find((p) => p.type === 'timeZoneName')?.value ?? timeZone;

  return {
    dateText,
    timeText: `${clock.format(start)}-${clock.format(getEventEndInstant(date, time))}`,
    zoneLabel,
  };
}

/** Current instant (epoch ms). Single entry point for "now" in render code. */
export function getCurrentTime(): number {
  return Date.now();
}

/**
 * Returns today's date as 'YYYY-MM-DD' in the America/Sao_Paulo timezone.
 *
 * Event dates and times in this project are authored in Brazil time (UTC-03:00,
 * see the `-03:00` offsets in EventCard). Deriving "today" from
 * `new Date().toISOString()` uses UTC, which rolls over to the next day after
 * ~21:00 BRT — prematurely classifying same-day events as past. Computing the
 * date in the São Paulo zone keeps the comparison aligned with the event data.
 */
export function getTodayInSaoPaulo(now: number = Date.now()): string {
  return getDayInZone(now, EVENT_TIME_ZONE);
}

/** The calendar day of an instant as 'YYYY-MM-DD' in the given IANA timezone. */
function getDayInZone(instant: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(instant));

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * A data de última alteração de um conteúdo ('YYYY-MM-DD'): o `lastmod` do
 * frontmatter ou, sem ele, a data de publicação. Valor inválido, futuro ou
 * anterior à publicação quebra o build.
 */
export function resolveLastmod(id: string, published: string, lastmod: unknown): string {
  if (lastmod === undefined) return published;

  // O YAML sem aspas já chega como Date.
  const value = lastmod instanceof Date ? lastmod.toISOString().slice(0, 10) : String(lastmod);
  const parsed = new Date(value);
  const isCalendarDay = !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;

  if (!isCalendarDay || value < published || value > getTodayInSaoPaulo()) {
    throw new Error(`"${id}": lastmod inválido (${value}). Use YYYY-MM-DD, entre ${published} e hoje.`);
  }
  return value;
}

/**
 * Default event duration assumed when the `time` field has a start but no
 * explicit end segment, so such events become "past" 1h30m after they start
 * rather than lasting the whole day.
 */
const DEFAULT_EVENT_DURATION_MS = 90 * 60 * 1000; // 1h30m

/**
 * Returns the instant (epoch ms) an event starts. Falls back to the start of
 * the day when `time` is missing or unparseable.
 */
function getEventStartInstant(date: string, time?: string): number {
  const startTime = time?.split('-')[0]?.trim();
  if (startTime && /^\d{2}:\d{2}$/.test(startTime)) {
    return new Date(`${date}T${startTime}:00-03:00`).getTime();
  }
  return new Date(`${date}T00:00:00-03:00`).getTime();
}

/**
 * Returns the instant (epoch ms) an event ends, given its 'YYYY-MM-DD' date
 * and 'HH:MM-HH:MM' time range, both authored in Brazil time (UTC-03:00,
 * fixed offset — Brazil has observed no DST since 2019).
 *
 * When there is no explicit end segment, falls back to the start instant plus
 * `DEFAULT_EVENT_DURATION_MS` (1h30m), so the event becomes "past" 1h30m after
 * it starts instead of lasting the whole day.
 */
function getEventEndInstant(date: string, time?: string): number {
  const endTime = time?.split('-')[1]?.trim();
  if (endTime && /^\d{2}:\d{2}$/.test(endTime)) {
    return new Date(`${date}T${endTime}:00-03:00`).getTime();
  }
  return getEventStartInstant(date, time) + DEFAULT_EVENT_DURATION_MS;
}

/**
 * Whether an event has already ended, comparing its end time (not just its
 * date) against the current instant. `Date.now()` is an absolute epoch value,
 * so this comparison is correct regardless of the server's local timezone.
 */
export function isEventPast(date: string, time?: string, now: number = Date.now()): boolean {
  return getEventEndInstant(date, time) < now;
}

/**
 * Whether an event starts today AND hasn't ended yet, where "today" and the
 * event's day are both taken in `timeZone` (São Paulo by default, the zone the
 * events are authored in; pass the visitor's zone when the schedule is shown
 * converted, so the badge agrees with the date on the card).
 * Used to drive the "Acontecendo Hoje!" indicator so it disappears once the
 * event's end time has passed, instead of lasting the whole day.
 */
export function isEventToday(
  date: string,
  time?: string,
  now: number = Date.now(),
  timeZone: string = EVENT_TIME_ZONE,
): boolean {
  return (
    getDayInZone(getEventStartInstant(date, time), timeZone) === getDayInZone(now, timeZone) &&
    !isEventPast(date, time, now)
  );
}

/**
 * Sort key (epoch ms) for ordering events by their start instant, so events
 * on the same date are ordered by time as well.
 */
export function getEventStartTimestamp(date: string, time?: string): number {
  return getEventStartInstant(date, time);
}

/**
 * The instant (epoch ms) an event ends, using the same rule as `isEventPast`
 * (1h30m after the start when `time` has no end segment).
 */
export function getEventEndTimestamp(date: string, time?: string): number {
  return getEventEndInstant(date, time);
}
