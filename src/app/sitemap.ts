import { MetadataRoute } from 'next'
import { getSortedPostsData } from '@/lib/posts'
import { getEvents, getPaginatedPastEvents } from '@/lib/events'
import { getSortedTopicList } from '@/lib/topics'
import { isEventPast } from '@/lib/date'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

/** A data mais recente entre as conhecidas; sem nenhuma, a entrada sai sem lastmod. */
const newest = (...dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1)

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getSortedPostsData()
  const { allEvents, past } = getEvents()

  const lastPost = newest(...posts.map((post) => post.lastmod))
  const lastPastEvent = newest(...past.map((event) => event.date))

  const entry = (route: string, lastModified?: string) => ({
    url: `${SITE_URL}${route}`,
    ...(lastModified && { lastModified }),
  })

  return [
    entry('', newest(lastPost, lastPastEvent)),
    entry('/blog', lastPost),
    entry('/events', lastPastEvent),
    entry('/topics', lastPost),
    // Páginas fixas: atualize a data quando mudar o texto da página.
    entry('/book-clubs/designing-data-intensive-applications', '2026-11-29'),
    entry('/about', '2026-09-26'),
    entry('/join', '2026-11-29'),
    entry('/apoiar', '2026-11-29'),
    entry('/codigo-conduta', '2026-08-30'),
    ...posts.map((post) => entry(`/posts/${post.id}`, post.lastmod)),
    // Um evento por acontecer não tem data de alteração conhecida: a dele está no futuro.
    ...allEvents.map((event) =>
      entry(`/events/${event.id}`, isEventPast(event.date, event.time) ? event.date : undefined),
    ),
    // Cada evento novo no histórico desloca todas as páginas.
    ...Array.from({ length: getPaginatedPastEvents().totalPages }, (_, i) =>
      entry(`/events/past/${i + 1}`, lastPastEvent),
    ),
    ...getSortedTopicList().map((topic) =>
      entry(
        `/topics/${topic.slug}`,
        newest(...posts.filter((post) => post.topics.some((t) => t.key === topic.key)).map((post) => post.lastmod)),
      ),
    ),
  ]
}
