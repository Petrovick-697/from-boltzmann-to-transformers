const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { min, max, step, frame } = require('../assets/canonical.cjs');

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'canonico.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
      try {
        await page.route(/^https?:/, route => route.abort());
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-canonico');
        const slider = bench.getByRole('slider', { name: 'Partículas do reservatório' });
        const reading = key => bench.locator('[data-canonical-' + key + '] annotation').textContent();
        const fractions = kind => bench.locator('[data-canonical-bar="' + kind + '"]').evaluateAll(
          bars => bars.map(bar => Number(bar.getAttribute('height')) / 150)
        );
        assert.equal(await slider.inputValue(), String(min));
        assert.equal((await fractions('finite'))[2], 0);
        assert.ok((await reading('finite')).endsWith('=0'));
        for (const [key, particles] of [['ArrowRight', min + step], ['End', max], ['Home', min]]) {
          await slider.press(key);
          const state = frame(particles);
          assert.equal(await slider.inputValue(), String(particles));
          assert.equal(await slider.getAttribute('aria-valuetext'), particles + ' partículas no reservatório');
          assert.equal(await reading('total'), 'U/\\varepsilon=' + state.capacity);
          assert.equal(await reading('beta'), '\\beta\\varepsilon=1');
          for (const kind of ['finite', 'limit']) {
            const rendered = await fractions(kind);
            assert.equal(rendered.length, 3);
            rendered.forEach((value, index) => assert.ok(Math.abs(value - state[kind][index]) < 1e-12));
          }
        }
        assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
        assert.deepEqual(errors, []);
        if (width === 320) {
          const link = page.locator('a[href="microcanonico.html#def:entropias-microcanonicas"]');
          const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
          await popup.locator('[id="def:entropias-microcanonicas"]').waitFor({ state: 'attached' });
          await popup.close();
        }
      } finally { await page.close(); }
    }
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-canonico .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.getByRole('slider', { name: 'Partículas do reservatório' }).count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Canônico: probabilidades, teclado, referência entre capítulos e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
