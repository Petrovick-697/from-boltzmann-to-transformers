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
    const lab = page.locator('#lab-hopfield-continuo');
    const beta = lab.getByRole('slider', { name: 'Temperatura inversa' });
    const start = lab.getByRole('slider', { name: 'Pista inicial' });
    const steps = lab.getByRole('slider', { name: 'Número de iterações' });
    const value = key => lab.locator('[data-continuous-' + key + '] annotation').textContent();
    const curve = lab.locator('[data-continuous-curve]');
    const marker = lab.locator('[data-continuous-point]');

    await steps.press('Home');
    assert.equal(await value('steps'), 'k=0');
    assert.equal(await value('drop'), 'E_\\beta(x_0)-E_\\beta(x_k)=0');
    assert.equal(Number(await marker.getAttribute('cx')), 225.5);
    await steps.press('ArrowRight');
    assert.equal(await value('steps'), 'k=1');
    assert.equal(await value('state'), 'x_k\\simeq 0{,}4621');
    const originalCurve = await curve.getAttribute('d');
    await beta.fill('1');
    assert.equal(await value('state'), 'x_k\\simeq 0{,}2449');
    assert.notEqual(await curve.getAttribute('d'), originalCurve);

    await beta.fill('2');
    await start.fill('0');
    await steps.press('End');
    assert.equal(await value('state'), 'x_k=0');
    assert.equal(await value('drop'), 'E_\\beta(x_0)-E_\\beta(x_k)=0');
    assert.equal(await value('slope'), "T_\\beta'(x_k)\\simeq 2");
    assert.equal(Number(await marker.getAttribute('cx')), 192);
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);

    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);

    if (width === 320) {
      const link = page.locator('a[href="particao.html#sec:hessiana-covariancia"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="sec:hessiana-covariancia"]').waitFor({ state: 'attached' });
      await popup.close();
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'Memórias associativas densas', exact: true }).click();
      await page.locator('[id="sec:memorias-associativas-densas"]').waitFor();
      await navigation.getByRole('link', { name: 'Redes de Hopfield contínuas modernas', exact: true }).click();
      await page.locator('[id="sec:hopfield-continuo"]').waitFor();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'hopfield-continuo.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-hopfield-continuo .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('.chapter table').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    console.log('Hopfield contínuo: mapa, trajetória, teclado, navegação e tabela estática conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
