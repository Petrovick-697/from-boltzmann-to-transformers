const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { min, max, frame } = require('../assets/microcanonical.cjs');

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'microcanonico.html')).href;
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
        const bench = page.locator('#lab-microcanonico');
        const slider = bench.getByRole('slider', { name: 'Partículas do gás A' });
        const curve = bench.locator('[data-microcanonical-profile]');
        const marker = bench.locator('[data-microcanonical-mode-dot]');
        const reading = key => bench.locator('[data-microcanonical-' + key + '] annotation').textContent();
        assert.equal(await slider.inputValue(), String(min));
        const initial = await curve.getAttribute('d');
        for (const [key, n] of [['ArrowRight', min + 1], ['End', max], ['Home', min]]) {
          await slider.press(key);
          const law = frame(n);
          assert.equal(await slider.inputValue(), String(n));
          assert.equal(await slider.getAttribute('aria-valuetext'), n + ' partículas no gás A');
          assert.equal(await reading('particles-actual'), '(N_A,N_B)=(' + n + ',' + law.particlesB + ')');
          assert.equal(await reading('mean'), '\\bar x=\\frac14');
          const graph = await curve.getAttribute('d');
          assert.ok(graph.startsWith('M28.000 146.000') && graph.endsWith('L402.000 146.000'));
          const peak = (28 + 374 * law.mode).toFixed(3);
          assert.ok(graph.includes('L' + peak + ' 16.000'));
          assert.equal(await marker.getAttribute('cx'), peak);
          assert.equal(graph === initial, n === min);
        }
        assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
        assert.deepEqual(errors, []);
        if (width === 320) {
          const link = page.locator('a[href="liouville.html#prop:teorema-liouville"]');
          const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
          await popup.locator('[id="prop:teorema-liouville"]').waitFor({ state: 'attached' });
          await popup.close();
        }
      } finally { await page.close(); }
    }
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-microcanonico .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.getByRole('slider', { name: 'Partículas do gás A' }).count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Microcanônico: extremos da bancada, teclado, referência a Liouville e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
