const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function checkInteractive(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const xor = page.locator('#lab-xor');
    const count = () => xor.locator('[data-xor-correct] annotation').textContent();
    const angle = xor.getByRole('slider', { name: 'Ângulo da normal' });
    const threshold = xor.getByRole('slider', { name: 'Limiar da predição' });
    const line = xor.locator('[data-xor-boundary]');
    const originalX = await line.getAttribute('x1');
    assert.equal(await angle.getAttribute('aria-valuetext'), '45 graus');
    assert.equal(await count(), '\\frac{3}{4}');
    assert.equal(await xor.locator('[data-xor-mistake][visibility="visible"]').count(), 1);
    await threshold.press('End');
    assert.equal(await count(), '\\frac{2}{4}');
    await angle.press('Home');
    assert.notEqual(await line.getAttribute('x1'), originalX);
    assert.equal(await xor.locator('[data-xor-mistake][visibility="visible"]').count(), 2);

    const ad = page.locator('#lab-diferenciacao');
    const note = key => ad.locator('[data-ad-' + key + '] annotation').textContent();
    assert.equal(await note('directional'), '\\dot J=32');
    assert.equal(await note('branches'), '\\overline x=8+24=32');
    await ad.getByLabel('Semente da tangente').selectOption('y');
    assert.equal(await note('directional'), '\\dot J=16');
    await ad.getByRole('slider', { name: 'Segunda entrada' }).fill('-2');
    assert.equal(await note('branches'), '\\overline x=-2+4=2');
    await ad.getByLabel('Semente da tangente').selectOption('x');
    assert.equal(await note('directional'), '\\dot J=2');

    for (const bench of [xor, ad]) {
      assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    }
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const links = await page.locator('a[href="aprendizagem.html#sec:otimizacao-aprendizagem"]').all();
      assert.ok(links.length > 0);
      for (const link of links) {
        const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
        try {
          await popup.locator('[id="sec:otimizacao-aprendizagem"]').waitFor({ state: 'attached' });
        } finally { await popup.close(); }
      }
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'redes-neurais.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    for (const id of ['lab-xor', 'lab-diferenciacao']) {
      assert.ok(await fallback.locator('#' + id + ' .occupancy-caption').isVisible());
    }
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Redes neurais: XOR, tangentes, adjuntos, teclado, diagramação e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
