import { getPostData, getSortedPostsData } from '@/lib/posts';
import Link from 'next/link';
import { Metadata } from 'next';
import FocusModeWrapper from '@/components/FocusModeWrapper';
import { FocusModeProvider } from '@/components/FocusModeContext';
import AuthorAvatar from '@/components/AuthorAvatar';
import DsaPlatformCallout from '@/components/DsaPlatformCallout';
import { getDsaTopicForContent } from '@/lib/dsa-platform';
import { buildKeywords, DEFAULT_POST_KEYWORDS, OG_DEFAULTS, postOgImages } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import { blogPostingJsonLd, breadcrumbJsonLd } from '@/lib/structured-data';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const posts = getSortedPostsData();
  return posts.map((post) => ({
    id: post.id,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const post = await getPostData(resolvedParams.id);

  return {
    title: post.title,
    description: post.description,
    keywords: buildKeywords([...(post.keywords ?? []), ...post.topics.map(topic => topic.name)], DEFAULT_POST_KEYWORDS),
    openGraph: {
      ...OG_DEFAULTS,
      type: 'article',
      publishedTime: post.date,
      authors: post.authors?.map(author => author.name) || [],
      tags: post.topics.map(topic => topic.name),
      images: postOgImages(post.id, post.image),
    },
  };
}

export default async function Post({ params }: Props) {
  const resolvedParams = await params;
  const post = await getPostData(resolvedParams.id);
  const authors = post.authors || [];
  const dsaTopic = getDsaTopicForContent(post.id);

  return (
    <FocusModeProvider>
      <JsonLd
        data={[
          blogPostingJsonLd(post),
          breadcrumbJsonLd([
            { name: 'Início', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/posts/${post.id}` },
          ]),
        ]}
      />
      <FocusModeWrapper>
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{post.title}</h1>
          <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
            <time dateTime={post.date}>{new Date(post.date).toLocaleDateString('pt-BR')}</time>
            {authors.length > 0 && (
              <>
                <span className="mx-2">•</span>
                <span>{authors.map(author => author.name).join(', ')}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {post.topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
              >
                {topic.name}
              </Link>
            ))}
          </div>
        </header>
        <div className="prose dark:prose-invert prose-lg max-w-none">
          <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
        </div>

        {dsaTopic && <DsaPlatformCallout topic={dsaTopic} className="mt-12" />}

        {authors.length > 0 && (
          <footer className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Sobre os Autores</h2>
            <div className="flex flex-col space-y-4">              {authors.map((author, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <AuthorAvatar author={author} />
                  {author.link ? (
                    <a
                      href={author.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-900 dark:text-white font-medium hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {author.name}
                    </a>
                  ) : (
                    <span className="text-gray-900 dark:text-white font-medium">{author.name}</span>
                  )}
                </div>
              ))}
            </div>
          </footer>
        )}
      </FocusModeWrapper>
    </FocusModeProvider>
  );
}