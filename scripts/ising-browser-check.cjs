const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { max, meanFieldMagnetization } = require('../assets/ising.cjs');

async function checkInteractive(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const bench = page.locator('#lab-ising');
    const slider = bench.getByRole('slider', { name: 'Acoplamento da cadeia' });
    const xref = page.locator('a[href="principios-variacionais.html#prop:principio-variacional-gibbs"]');
    const reading = key => bench.locator('[data-ising-' + key + '-zero] annotation').textContent();
    const origin = async kind => {
      const coordinates = await bench.locator('[data-ising-' + kind + ']').getAttribute('d');
      return Number(coordinates.slice(1).split('L')[0].split(' ')[1]);
    };
    assert.equal(await slider.inputValue(), '0.75');
    assert.equal(await reading('chain'), 'm_\\infty(0^+)=0');
    assert.ok((await reading('mean-field')).includes('\\approx'));
    assert.equal(await origin('chain'), 167);
    assert.ok(await origin('mean-field') < 167);
    await slider.press('Home');
    assert.equal(await slider.inputValue(), '0');
    assert.equal(await reading('mean-field'), 'm_{\\mathrm{CM}}(0^+)=0');
    assert.equal(await origin('mean-field'), 167);
    await slider.press('End');
    assert.equal(await slider.inputValue(), String(max));
    assert.equal(await slider.getAttribute('aria-valuetext'), 'Acoplamento 1,2');
    assert.ok(Math.abs(await origin('mean-field') - (167 - 150 * meanFieldMagnetization(max, 0))) < 0.001);
    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const [popup] = await Promise.all([page.waitForEvent('popup'), xref.click()]);
      await popup.locator('[id="prop:principio-variacional-gibbs"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'ising.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-ising .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Ising: ramos da magnetização, teclado, diagramação, referência e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
