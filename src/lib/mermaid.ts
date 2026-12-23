import type { Element, ElementContent, Root } from 'hast';
import type { MermaidConfig } from 'mermaid';
import rehypeMermaid, { type RehypeMermaidOptions } from 'rehype-mermaid';
import type { Processor } from 'unified';

const lightConfig: MermaidConfig = {
  startOnLoad: false,
  securityLevel: 'loose',
  theme: 'base',
  themeVariables: {
    primaryColor: '#4f46e5',
    primaryTextColor: '#1e293b',
    primaryBorderColor: '#6366f1',
    lineColor: '#4f46e5',
    secondaryColor: '#64748b',
    tertiaryColor: '#e2e8f0',
    fontFamily: 'arial, sans-serif',
    fontSize: '16px',
    nodeBorder: '#4f46e5',
    edgeLabelBackground: 'rgba(255, 255, 255, 0.8)',
    mainBkg: '#f8fafc',
    textColor: '#1e293b',
    arrowheadColor: '#4f46e5',
    labelColor: '#1e293b',
    edgeColor: '#4f46e5',
    nodeTextColor: '#1e293b',
    edgeTextColor: '#3730a3',
    edgeTextFontWeight: 'bold',
    edgeTextFontSize: '14px',
  },
  flowchart: {
    htmlLabels: true,
    curve: 'basis',
    useMaxWidth: true,
    rankSpacing: 100,
    nodeSpacing: 80,
    padding: 20,
  },
};

const darkConfig: MermaidConfig = {
  ...lightConfig,
  theme: 'dark',
  themeVariables: { fontFamily: 'arial, sans-serif', fontSize: '16px' },
};

// O tema do site é uma classe no <html>, então cada diagrama é renderizado duas
// vezes e o CSS mostra uma. A opção `dark` do rehype-mermaid não vale para SVG inline.
const LIGHT = 'language-mermaid';
const DARK = 'language-mermaid-dark';

const hasClass = (node: ElementContent, name: string): node is Element =>
  node.type === 'element' && Array.isArray(node.properties.className) && node.properties.className.includes(name);

function visit(node: Root | Element, onElement: (element: Element) => void) {
  for (const child of node.children) {
    if (child.type === 'element') {
      onElement(child);
      visit(child, onElement);
    }
  }
}

/** Põe depois de cada bloco Mermaid uma cópia marcada para o tema escuro. */
export function rehypeCopyMermaidForDark() {
  return (tree: Root) => {
    const blocks: { parent: Root | Element; pre: Element; source: Element }[] = [];
    const collect = (parent: Root | Element) => {
      for (const child of parent.children) {
        if (child.type !== 'element') continue;
        const source = child.tagName === 'pre' && child.children.find((code) => hasClass(code, LIGHT));
        if (source) blocks.push({ parent, pre: child, source: source as Element });
        else collect(child);
      }
    };
    collect(tree);

    for (const { parent, pre, source } of blocks) {
      const copy: Element = { ...pre, children: [{ ...source, properties: { className: [DARK] } }] };
      parent.children.splice(parent.children.indexOf(pre) + 1, 0, copy);
    }
  };
}

export function rehypeRestoreDarkMermaid() {
  return (tree: Root) => visit(tree, (element) => {
    if (hasClass(element, DARK)) element.properties.className = [LIGHT];
  });
}

export const lightMermaid: RehypeMermaidOptions = { mermaidConfig: lightConfig };
export const darkMermaid: RehypeMermaidOptions = { mermaidConfig: darkConfig, prefix: 'mermaid-dark' };

// O unified junta dois `use` do mesmo plugin; o wrapper dá um segundo.
export function rehypeMermaidDark(this: Processor) {
  return rehypeMermaid.call(this, darkMermaid);
}
