// Resume os relatórios do Lighthouse em Markdown, para o PR e o resumo do job.
import fs from 'node:fs';
import path from 'node:path';

const dir = '.lighthouseci';
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));

const rows = manifest.map((run) => {
  const report = JSON.parse(fs.readFileSync(path.resolve(dir, run.jsonPath), 'utf8'));
  const failed = report.categories.accessibility.auditRefs
    .filter((ref) => report.audits[ref.id].score === 0)
    .map((ref) => `\`${ref.id}\``);
  const score = Math.round(run.summary.accessibility * 100);
  return `| ${new URL(run.url).pathname} | ${score} | ${failed.join(', ') || '-'} |`;
});

console.log(['### Acessibilidade (Lighthouse)', '', '| Página | Nota | Auditorias que falharam |', '| --- | --- | --- |', ...rows].join('\n'));
