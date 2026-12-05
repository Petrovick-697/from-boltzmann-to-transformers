const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);

    const lab = page.locator('#lab-simetrias-posicoes');
    const order = lab.getByLabel('Ordem dos símbolos');
    const mask = lab.getByLabel('Máscara', { exact: true });
    const matrix = lab.locator('[data-position-reordered]');
    const firstRow = () => matrix.locator('tbody tr').first().locator('td annotation').allTextContents();
    const formula = key => lab.locator('[data-position-' + key + '] annotation').textContent();
    const comparison = lab.locator('[data-position-comparison]');

    assert.deepEqual(await matrix.locator('th[scope="col"]').allTextContents(), ['C', 'B', 'A']);
    assert.deepEqual(await firstRow(), ['1', '0', '0']);
    assert.equal(await formula('output'), '\\bigl(9,\\,5,\\,3\\bigr)');
    assert.equal(await formula('permuted'), '\\bigl(\\tfrac{21}{4},\\,2,\\,0\\bigr)');
    assert.equal(await comparison.textContent(), 'Saídas diferem.');

    await order.focus();
    await page.keyboard.press('Tab');
    assert.ok(await mask.evaluate(element => element === document.activeElement));
    await mask.selectOption('transported');
    assert.deepEqual(await firstRow(), ['\\tfrac{2}{4}', '\\tfrac{1}{4}', '\\tfrac{1}{4}']);
    assert.equal(await formula('output'), await formula('permuted'));
    assert.equal(await comparison.textContent(), 'Saídas coincidem.');

    await mask.selectOption('none');
    assert.equal(await formula('output'), '\\bigl(\\tfrac{21}{4},\\,\\tfrac{15}{4},\\,3\\bigr)');
    assert.equal(await formula('output'), await formula('permuted'));
    await order.selectOption('012');
    await mask.selectOption('fixed');
    assert.deepEqual(await matrix.locator('th[scope="row"]').allTextContents(), ['A', 'B', 'C']);
    assert.equal(await formula('output'), '\\bigl(0,\\,2,\\,\\tfrac{21}{4}\\bigr)');
    assert.equal(await formula('output'), await formula('permuted'));

    const audit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent),
      wideTables: [...document.querySelectorAll('.position-symmetry-matrices table')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.caption.textContent),
    }));
    assert.deepEqual(audit, { overflow: false, wideMath: [], wideTables: [] });
    assert.deepEqual(errors, []);

    if (width === 320) {
      const link = page.locator('a[href="mecanismo-atencao.html#eq:matriz-mecanismo-atencao"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="eq:matriz-mecanismo-atencao"]').waitFor({ state: 'attached' });
      await popup.close();

      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'O mecanismo de atenção', exact: true }).click();
      await page.locator('[id="sec:mecanismo-atencao"]').waitFor();
      await navigation.getByRole('link', { name: 'Simetrias, posições e estrutura sequencial', exact: true }).click();
      await page.locator('[id="sec:simetrias-posicoes"]').waitFor();
    }
  } finally {
    await page.close();
  }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'simetrias-posicoes.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-simetrias-posicoes .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('#saidas-simetrias-posicoes table').isVisible());
    assert.equal(await fallback.getByRole('combobox', { name: 'Ordem dos símbolos' }).count(), 0);
    assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    console.log('Simetrias e posições: máscaras, leitura exata, teclado, navegação e tabela estática conferidos.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
