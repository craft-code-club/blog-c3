import { expect, test } from '@playwright/test';

// Sem JavaScript: o que aparece aqui é o que um crawler recebe.
test.use({ javaScriptEnabled: false });

const posts = [
  { id: 'dsa-dijkstra', diagrams: 1 }, // flowchart
  { id: 'sd-object-storage-like-s3', diagrams: 6 }, // inclui sequence e C4
];

for (const { id, diagrams } of posts) {
  test(`${id}: diagramas Mermaid já vêm como SVG no HTML`, async ({ page }) => {
    await page.goto(`/posts/${id}`);

    const svgs = page.locator('.prose svg[id^="mermaid-"]');
    await expect(svgs).toHaveCount(diagrams);
    for (const svg of await svgs.all()) {
      await expect(svg).toBeVisible();
    }
    await expect(page.locator('code.language-mermaid')).toHaveCount(0);
  });
}
