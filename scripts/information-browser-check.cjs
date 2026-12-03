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
    const bench = page.locator('#lab-informacao');
    const at = name => bench.locator('[data-information-' + name + ']');
    const reading = name => at(name).locator('annotation').textContent();
    const gap = at('gap');
    const gapHeight = async () => Number(await gap.getAttribute('y1')) - Number(await gap.getAttribute('y2'));
    const actual = bench.getByRole('slider', { name: 'Taxa real de troca' });
    const forecast = bench.getByRole('slider', { name: 'Taxa prevista de troca' });
    const initialCurve = await at('curve').getAttribute('d');
    assert.ok((await reading('divergence')).includes('\\approx'));
    assert.ok(await gapHeight() > 0);
    const parameter = at('actual').locator('.katex-html .katex-base').first();
    assert.equal(await parameter.evaluate(node => getComputedStyle(node).display), 'inline-block');

    await forecast.fill('0.2');
    assert.equal(await reading('divergence'), 'D=0');
    assert.equal(await gapHeight(), 0);
    assert.equal(await at('curve').getAttribute('d'), initialCurve);
    await actual.press('End');
    assert.equal(await actual.getAttribute('aria-valuetext'), '0,5');
    assert.equal(await reading('mutual'), 'I(X;Y)=0');
    assert.notEqual(await at('curve').getAttribute('d'), initialCurve);
    await actual.press('Home');
    assert.equal(await reading('entropy'), 'H(X\\mid Y)=0');
    await forecast.press('End');
    assert.equal(await forecast.getAttribute('aria-valuetext'), '0,99');
    assert.ok(Math.abs(await gapHeight() / 30 - Math.log(100)) < 1e-4);

    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const xref = page.locator('a[href="principios-variacionais.html#sec:log-sum-exp-variacional"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), xref.click()]);
      await popup.locator('[id="sec:log-sum-exp-variacional"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'informacao.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-informacao .occupancy-caption').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Informação: calibração, extremos, teclado, diagramação e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
