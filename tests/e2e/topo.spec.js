// Lote 1 do plano de correções: o topo da página inicial.
// Confere na tela o que o teste simples (testes/site.js) não consegue ver.
const { test, expect } = require('@playwright/test');

// Abre a home já parada: sem animação de entrada, com as fontes carregadas.
async function abrir(page, largura, altura = 800) {
  await page.setViewportSize({ width: largura, height: altura });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}

// Caixas de cada linha de texto do topo (rótulo, título, texto de apoio) e dos botões.
function caixasDoTexto(page) {
  return page.evaluate(() => {
    const caixas = [];
    const conteudo = document.querySelector('.abertura .conteudo');
    for (const el of conteudo.querySelectorAll('.rotulo, h1, .lead')) {
      const r = document.createRange();
      r.selectNodeContents(el);
      for (const c of r.getClientRects()) if (c.width > 0 && c.height > 0)
        caixas.push({ quem: el.className || el.tagName, x: c.left, y: c.top, w: c.width, h: c.height });
    }
    for (const el of conteudo.querySelectorAll('.botoes a, .faisca')) {
      const c = el.getBoundingClientRect();
      caixas.push({ quem: el.className, x: c.left, y: c.top, w: c.width, h: c.height });
    }
    return caixas;
  });
}

const cruza = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test.describe('texto do topo não fica em cima do monograma verde', () => {
  for (const largura of [375, 768, 900, 1024, 1180, 1280, 1366, 1440, 1920]) {
    test(`largura ${largura}px`, async ({ page }, info) => {
      await abrir(page, largura);
      const corte = await page.evaluate(() => {
        const img = document.querySelector('.abertura .corte img');
        const c = img.getBoundingClientRect();
        return { x: c.left, y: c.top, w: c.width, h: c.height, opacidade: Number(getComputedStyle(img.parentElement).opacity) };
      });
      const caixas = await caixasDoTexto(page);
      const emCima = caixas.filter(c => cruza(c, corte));
      await page.screenshot({ path: info.outputPath(`topo-${largura}.jpg`), type: 'jpeg', quality: 70 });
      // Pode encostar só se o monograma estiver apagado (32%, como no celular): aí o texto segue legível.
      if (corte.opacidade > 0.32) {
        const r = c => `${c.quem} x${Math.round(c.x)}-${Math.round(c.x + c.w)} y${Math.round(c.y)}-${Math.round(c.y + c.h)}`;
        expect(emCima.map(r), `texto sobre o monograma em ${largura}px (monograma: ${r({ quem: 'corte', ...corte })})`).toEqual([]);
      }
      // E nenhuma linha passa da largura da tela.
      for (const c of caixas) expect(c.x + c.w, `${c.quem} sai da tela`).toBeLessThanOrEqual(largura);
    });
  }
});

test('o título é lido sem o botão da faísca', async ({ page }) => {
  await abrir(page, 1366);
  const titulo = page.getByRole('heading', { level: 1 });
  await expect(titulo).toHaveAccessibleName('Apps simples, úteis e bonitos.');
  await expect(titulo.getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Soltar uma faísca' })).toBeVisible();
});

for (const largura of [375, 1366]) {
  test(`o botão da faísca dá para tocar (24px ou mais) em ${largura}px`, async ({ page }) => {
    await abrir(page, largura);
    const c = await page.getByRole('button', { name: 'Soltar uma faísca' }).boundingBox();
    expect(c.width).toBeGreaterThanOrEqual(24);
    expect(c.height).toBeGreaterThanOrEqual(24);
  });
}

test('com "reduzir movimento" a faísca ainda responde ao toque', async ({ page }) => {
  await abrir(page, 1366);
  await page.getByRole('button', { name: 'Soltar uma faísca' }).click();
  await expect(page.locator('.brilho')).toHaveCount(7);
  await expect(page.locator('.brilho')).toHaveCount(0, { timeout: 3000 });
});

test('a faísca do título para de piscar sozinha', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto('/');
  const voltas = await page.locator('.abertura .faisca svg').evaluate(el => getComputedStyle(el).animationIterationCount);
  expect(voltas).not.toBe('infinite');
});
