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
    const bench = page.locator('#lab-aprendizagem');
    const at = name => bench.locator('[data-learning-' + name + ']');
    const reading = name => at(name).locator('annotation').textContent();
    const position = name => at(name).getAttribute('cx');
    const successes = bench.getByRole('slider', { name: 'Sucessos observados' });
    const prior = bench.getByRole('slider', { name: 'Expoente da priori' });
    assert.equal(await successes.getAttribute('aria-valuetext'), '8 de 10');
    assert.ok(Number(await position('posterior-mode')) < Number(await position('likelihood-mode')));
    assert.ok((await reading('map-risk')).includes('0{,}70299'));
    const parameter = at('prior').locator('.katex-html .katex-base').first();
    assert.equal(await parameter.evaluate(node => getComputedStyle(node).display), 'inline-block');

    await successes.press('End');
    assert.equal(await reading('mv-risk'), 'R(\\widehat\\theta_{\\mathrm{MV}})=+\\infty');
    await prior.press('Home');
    assert.equal(await at('likelihood').getAttribute('d'), await at('posterior').getAttribute('d'));
    assert.equal(await reading('map-risk'), 'R(\\widehat\\theta_{\\mathrm{MAP}})=+\\infty');
    await prior.press('End');
    assert.equal(await prior.getAttribute('aria-valuetext'), '12');
    assert.ok((await reading('map-risk')).includes('\\approx'));
    await successes.fill('6');
    assert.equal(await position('likelihood-mode'), await at('population').getAttribute('x1'));
    assert.ok(Number(await position('posterior-mode')) < Number(await position('likelihood-mode')));

    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const xref = page.locator('a[href="informacao.html#sec:entropia-cruzada"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), xref.click()]);
      await popup.locator('[id="sec:entropia-cruzada"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'aprendizagem.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-aprendizagem .occupancy-caption').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Aprendizagem: picos, riscos, teclado, diagramação e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
