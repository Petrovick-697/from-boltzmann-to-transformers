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
    const bench = page.locator('#lab-monte-carlo');
    const at = name => bench.locator('[data-monte-carlo-' + name + ']');
    const count = () => at('count').locator('annotation').textContent();
    const curve = () => at('curve').getAttribute('d');
    const exact = () => at('exact-m').locator('annotation').textContent();
    const start = bench.getByRole('button', { name: 'Avançar 1', exact: true });
    const batch = bench.getByRole('button', { name: 'Avançar 32', exact: true });
    assert.equal(await at('lattice').locator('[data-spin="1"]').count(), 16);
    assert.equal(await count(), '0');
    assert.equal(await exact(), '\\langle m\\rangle_\\pi=0');
    const parameter = at('coupling').locator('.katex-html .katex-base').first();
    assert.equal(await parameter.evaluate(node => getComputedStyle(node).display), 'inline-block');
    await start.press('Enter');
    assert.equal(await count(), '1');
    const first = await curve();
    await batch.press('Space');
    assert.equal(await count(), '33');
    assert.ok((await curve()).includes('L'));
    for (let i = 0; i < 2; i += 1) await batch.press('Enter');
    assert.equal(await count(), '97');
    assert.equal(await at('start').textContent(), '2');
    await bench.getByRole('button', { name: 'Reiniciar' }).press('Enter');
    assert.equal(await count(), '0');
    await start.press('Enter');
    assert.equal(await curve(), first);
    await bench.getByLabel('Regra de atualização').selectOption('gibbs');
    assert.equal(await count(), '0');
    const field = bench.getByRole('slider', { name: 'Campo reduzido' });
    await field.press('End');
    assert.equal(await field.getAttribute('aria-valuetext'), 'Campo 0,3');
    assert.ok((await exact()).includes('\\approx'));
    assert.ok(Number(await at('reference').getAttribute('y1')) < 88);
    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const xref = page.locator('a[href="ising.html#sec:transferencia-ising"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), xref.click()]);
      await popup.locator('[id="sec:transferencia-ising"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'monte-carlo.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-monte-carlo .occupancy-caption').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Monte Carlo: trajetória, reinício, teclado, diagramação e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
