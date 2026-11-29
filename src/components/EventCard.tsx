"use client";

import type { Event } from "@/lib/events";
import {
  EVENT_TIME_ZONE,
  formatEventSchedule,
  getVisitorTimeZone,
  isEventPast,
  isEventToday,
} from "@/lib/date";
import { useHydrated } from "@/lib/useHydrated";
import { DISCORD_PAGE_PATH } from "@/lib/discord";
import { absoluteUrl } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import EventTags from "./EventTags";

export default function EventCard({
  event,
  isPast: isPastProp,
  compact = false,
  featured = false,
  now,
}: {
  event: Event;
  isPast?: boolean;
  compact?: boolean;
  featured?: boolean;
  /** Epoch ms used instead of `Date.now()`, so the first client render can match the static HTML. */
  now?: number;
}) {
  // First render matches the static HTML (as authored, Brasília); after hydration
  // it is converted to the visitor's timezone when that differs.
  const hydrated = useHydrated();
  const schedule = formatEventSchedule(
    event.date,
    event.time,
    hydrated ? getVisitorTimeZone() : EVENT_TIME_ZONE,
  );
  const isToday = isEventToday(event.date, event.time, now);
  const isPast = isPastProp ?? isEventPast(event.date, event.time, now);
  const hasYoutubeRegistrationLink = event.registrationLink?.includes(
    "youtube.com/watch?v=",
  );

  const getCalendarUrl = (event: Event) => {
    const startDate = new Date(
      `${event.date}T${event.time.split("-")[0]}-03:00`,
    );
    const endDate = new Date(`${event.date}T${event.time.split("-")[1]}-03:00`);

    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.append("action", "TEMPLATE");
    url.searchParams.append("text", event.title);
    // O link vai para dentro de um convite de calendário, fora do site, então
    // precisa ser absoluto. Sem `registrationLink` a descrição vai sem link, em
    // vez de com um href="undefined".
    const registrationUrl = event.registrationLink
      ? absoluteUrl(event.registrationLink)
      : null;
    url.searchParams.append(
      "details",
      `${event.description}${registrationUrl ? `\n\n<a href="${registrationUrl}">Link para o evento (${registrationUrl})</a>` : ""}`,
    );
    url.searchParams.append("location", event.location);
    url.searchParams.append(
      "dates",
      `${startDate.toISOString().replace(/[-:]/g, "").split(".")[0]}Z/${
        endDate.toISOString().replace(/[-:]/g, "").split(".")[0]
      }Z`,
    );

    return url.toString();
  };

  return (
    <article
      className={`rounded-lg shadow-xs border overflow-hidden transition-all hover:shadow-lg ${
        featured ? "flex flex-col lg:flex-row" : "flex flex-col h-full"
      } ${
        isToday
          ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 ring-2 ring-blue-500 dark:ring-blue-400"
          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:ring-2 hover:ring-blue-500 dark:hover:ring-blue-400 hover:border-blue-200 dark:hover:border-blue-800"
      }`}
    >
      {featured && (
        <div className="hidden lg:block lg:w-1/2 shrink-0 p-6">
          <div className="relative w-full h-full rounded-lg overflow-hidden">
            {event.banner && (
              <Image
                src={`/events/${event.banner}`}
                alt={event.title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain"
              />
            )}
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col">
        <div className="p-6 flex-grow flex flex-col">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
            <time dateTime={`${event.date}T${event.time.split("-")[0]}-03:00`}>
              {schedule.dateText}
            </time>
            <span>•</span>
            <span>
              {schedule.timeText} ({schedule.zoneLabel})
            </span>
            <span>•</span>
            <span className="capitalize">{event.type}</span>
            {isToday && (
              <>
                <span>•</span>
                <span className="text-green-600 dark:text-green-400 font-medium animate-pulse">
                  Acontecendo Hoje!
                </span>
              </>
            )}
          </div>

          {!compact && event.tags && event.tags.length > 0 && (
            <EventTags tags={event.tags} className="mb-3" />
          )}

          <Link href={`/events/${event.id}`} className="group mb-3">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {event.title}
            </h3>
          </Link>

          <div className="flex-grow flex flex-col">
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {event.description}
            </p>

            <div className="mt-auto space-y-4">
              <div className="flex items-center text-gray-600 dark:text-gray-300">
                <svg
                  className="h-5 w-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>{event.location}</span>
              </div>

              {!compact && event.speakers && event.speakers.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Palestrantes:
                  </h4>
                  <ul className="space-y-1">
                    {event.speakers.map((speaker, index) => (
                      <li
                        key={index}
                        className="text-gray-600 dark:text-gray-300"
                      >
                        {speaker.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 pt-0 mt-auto space-y-3">
          {compact ? (
            <Link
              href={`/events/${event.id}`}
              className="flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
            >
              Ver Detalhes
            </Link>
          ) : isPast && !isToday ? (
            <div className="flex gap-3">
              <Link
                href={`/events/${event.id}`}
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
              >
                Ver Detalhes
              </Link>
              {event.recordingLink && (
                <a
                  href={event.recordingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-purple-600 dark:bg-purple-500 hover:bg-purple-700 dark:hover:bg-purple-600 text-white"
                >
                  Assistir Gravação
                </a>
              )}
            </div>
          ) : isToday ? (
            <div className="flex gap-3">
              <a
                href={event.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-green-600 dark:bg-green-500 hover:bg-green-700 dark:hover:bg-green-600 text-white font-medium"
              >
                Participar Agora
              </a>
              <Link
                href={DISCORD_PAGE_PATH}
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
              >
                Entrar no Discord
              </Link>
            </div>
          ) : hasYoutubeRegistrationLink ? (
            <div className="flex gap-3">
              <a
                href={event.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-green-600 dark:bg-green-500 hover:bg-green-700 dark:hover:bg-green-600 text-white font-medium"
              >
                Agendar Lembrete
              </a>
              <Link
                href={DISCORD_PAGE_PATH}
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
              >
                Entrar no Discord
              </Link>
            </div>
          ) : (
            <div className="flex gap-3">
              <a
                href={getCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-purple-600 dark:bg-purple-500 hover:bg-purple-700 dark:hover:bg-purple-600 text-white"
              >
                Adicionar ao Calendário
              </a>
              <Link
                href={DISCORD_PAGE_PATH}
                className="flex-1 flex items-center justify-center text-center px-4 py-2 rounded-md transition-colors bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
              >
                Entrar no Discord
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
