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

    const svgs = page.locator('.prose svg[id^="mermaid-"]:visible');
    await expect(svgs).toHaveCount(diagrams);
    for (const svg of await svgs.all()) {
      await expect(svg).toBeVisible();
    }
    await expect(page.locator('code.language-mermaid')).toHaveCount(0);
  });
}

test.describe('tema', () => {
  test.use({ javaScriptEnabled: true });

  for (const scheme of ['light', 'dark'] as const) {
    test(`mostra só a versão ${scheme} de cada diagrama`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/posts/sd-object-storage-like-s3');

      const visible = page.locator('.prose svg[id^="mermaid-"]:visible');
      await expect(visible).toHaveCount(6);
      for (const svg of await visible.all()) {
        const id = await svg.getAttribute('id');
        expect(id?.startsWith('mermaid-dark-')).toBe(scheme === 'dark');
      }
    });
  }
});
