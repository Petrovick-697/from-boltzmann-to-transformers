const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { min, max, step, frame } = require('../assets/gibbs-inference.cjs');

async function checkInteractive(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const bench = page.locator('#lab-principios-variacionais');
    const slider = bench.getByRole('slider', { name: 'Partículas do reservatório' });
    const support = bench.getByRole('combobox', { name: 'Níveis na inferência' });
    const reading = key => bench.locator('[data-gibbs-inference-' + key + '] annotation').textContent();
    const fractions = kind => bench.locator('[data-gibbs-inference-bar="' + kind + '"]').evaluateAll(
      bars => bars.map(bar => Number(bar.getAttribute('height')) / 150)
    );
    const inferredBar = bench.locator('[data-gibbs-inference-bar="inferred"]').first();
    assert.notEqual(await inferredBar.evaluate(bar => getComputedStyle(bar).strokeDasharray), 'none');
    const inferredKey = bench.locator('.canonical-approximation-key');
    assert.equal(await inferredKey.evaluate(key => getComputedStyle(key).borderTopStyle), 'dashed');
    for (const [key, particles] of [[null, min], ['ArrowRight', min + step], ['End', max], ['Home', min]]) {
      if (key) await slider.press(key);
      const state = frame(particles);
      assert.equal(await slider.inputValue(), String(particles));
      assert.equal(await slider.getAttribute('aria-valuetext'), particles + ' partículas no reservatório');
      for (const kind of ['physical', 'inferred']) {
        const rendered = await fractions(kind);
        assert.equal(rendered.length, 3);
        rendered.forEach((value, index) => assert.ok(Math.abs(value - state[kind][index]) < 1e-12));
      }
    }
    assert.equal(await reading('mean'), 'U/\\varepsilon=\\frac15');
    assert.equal(await reading('physical'), 'p_R(2)=0');
    assert.ok((await fractions('inferred'))[2] > 0);
    assert.equal(await reading('ratio'), 'R(p_R)=0\\qquad R(p_J)=1');

    await support.press('End');
    assert.equal(await support.inputValue(), 'accessible');
    assert.deepEqual(await fractions('inferred'), await fractions('physical'));
    assert.equal(await reading('gap'), '\\Delta S/k_{\\mathrm B}=0');
    assert.equal(await reading('inferred'), 'p_J(2)=0');
    assert.equal(await reading('ratio'), 'R(p_R)=0\\qquad R(p_J)=0');

    await slider.press('ArrowRight');
    const curvedBath = frame(min + step, true);
    assert.ok(Math.abs((await fractions('inferred'))[2] - curvedBath.inferred[2]) < 1e-12);
    assert.ok((await fractions('physical'))[2] > 0);
    assert.notDeepEqual(await fractions('inferred'), await fractions('physical'));
    assert.ok((await reading('ratio')).endsWith('R(p_J)=1'));
    await support.press('Home');
    assert.equal(await support.inputValue(), 'all');

    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wideEquations = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).length
    );
    assert.equal(wideEquations, 0);
    if (width === 320) {
      const link = page.locator('a[href="canonico.html#lab-canonico"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('#lab-canonico').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'principios-variacionais.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 375, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-principios-variacionais .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.locator('[id="tab:contagem-jaynes"] + .math.display').isVisible(), true);
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Princípios variacionais: suporte, curvatura, teclado, referência e tabela sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
