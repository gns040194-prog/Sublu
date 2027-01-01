// Rodapé: links para as páginas de texto do Pós-Crédito (ajudam o Google a encontrá-las).
const { test, expect } = require('@playwright/test');
const GUIAS = ['organizar-series', 'alternativa-tv-time', 'cena-pos-creditos'];
for (const largura of [390, 1280]) {
  test(`rodapé tem os guias e cabe na tela (${largura}px)`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const g of GUIAS) await expect(page.locator(`footer a[href="https://poscredito.sublu.com.br/${g}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('footer').screenshot({ path: `test-results/rodape-${largura}.png` });
  });
}
