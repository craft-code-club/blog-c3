import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getSortedPostsData } from '@/lib/posts';
import { OG_DEFAULTS, OG_SIZE } from '@/lib/seo';

export const dynamic = 'force-static';
export const dynamicParams = false;

// Vira `out/og/<slug>.png` no build: a imagem social dos posts sem `image`.
export function generateStaticParams() {
  return getSortedPostsData().map((post) => ({ file: `${post.id}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Só o frontmatter: renderizar o corpo do post não faz falta aqui.
  const post = getSortedPostsData().find((p) => `${p.id}.png` === file)!;
  const logo = fs.readFileSync(path.join(process.cwd(), 'public', 'logo.png')).toString('base64');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#0f172a',
          borderBottom: '12px solid #2563eb',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 34 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={`data:image/png;base64,${logo}`} width={76} height={80} style={{ marginRight: 24 }} />
          {OG_DEFAULTS.siteName}
        </div>
        <div style={{ display: 'flex', fontSize: post.title.length > 45 ? 60 : 72, lineHeight: 1.2 }}>
          {post.title}
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: '#93c5fd' }}>
          {post.topics.map((topic) => topic.name).join('  ·  ')}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
