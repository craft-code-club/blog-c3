import rehypeHighlight from "rehype-highlight";
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import rehypeMermaid from 'rehype-mermaid';
import { lightMermaid, rehypeCopyMermaidForDark, rehypeMermaidDark, rehypeRestoreDarkMermaid } from './mermaid';

// Um processador só: o renderer do Mermaid vive nele e reaproveita o navegador
// entre páginas renderizadas ao mesmo tempo.
const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true }) // Allow HTML to pass through
    // Diagramas viram SVG no build. Um diagrama inválido derruba o build.
    .use(rehypeCopyMermaidForDark)
    .use(rehypeMermaid, lightMermaid)
    .use(rehypeRestoreDarkMermaid)
    .use(rehypeMermaidDark)
    .use(rehypeSlug)
    .use(rehypeHighlight)
    .use(rehypeStringify, { allowDangerousHtml: true }); // Preserve HTML in the output

/**
 * Converte o corpo em Markdown de um post ou evento em HTML. Os dois usam o
 * mesmo pipeline, então o que funciona num post funciona igual num evento.
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  const processedContent = await processor.process(markdown);

  // Adjust image paths dynamically
  return processedContent
    .toString()
    .replace(/<img src="\/public/g, `<img src="`)
    .replace(/<img src="\.\.\/\.\.\/public/g, `<img src="`);
}
