const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { min, max, maxB, frame } = require('../assets/microcanonical.cjs');

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'microcanonico.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 360, 375, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
      try {
        await page.route(/^https?:/, route => route.abort());
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-microcanonico');
        const sliderA = bench.getByRole('slider', { name: 'Partículas do gás A' });
        const sliderB = bench.getByRole('slider', { name: 'Partículas do gás B' });
        const curve = bench.locator('[data-microcanonical-profile]');
        const marker = bench.locator('[data-microcanonical-mode-dot]');
        const meanLine = bench.locator('[data-microcanonical-mean-line]');
        const spread = bench.locator('[data-microcanonical-spread]');
        const reading = key => bench.locator('[data-microcanonical-' + key + '] annotation').textContent();
        assert.equal(await sliderA.inputValue(), String(min));
        assert.equal(await sliderB.inputValue(), '3');
        await sliderA.press('End');
        await sliderB.press('End');
        assert.equal(await sliderA.inputValue(), String(max));
        assert.equal(await sliderB.inputValue(), String(maxB));
        await sliderA.press('Home');
        await sliderB.press('Home');
        await sliderB.press('ArrowRight');
        await sliderB.press('ArrowRight');
        const initial = await curve.getAttribute('d');
        for (const [a, b] of [[1, 3], [3, 1], [1, 1], [8, 24], [1, maxB], [max, 1], [max, maxB]]) {
          await sliderA.fill(String(a));
          await sliderB.fill(String(b));
          const law = frame(a, b);
          assert.equal(await sliderA.getAttribute('aria-valuetext'), a + ' partículas no gás A');
          assert.equal(await sliderB.getAttribute('aria-valuetext'), b + ' partículas no gás B');
          assert.equal(await reading('particles-actual'), '(N_A,N_B)=(' + a + ',' + b + ')');
          assert.equal(await reading('mean'), '\\bar x=\\frac{' + a + '}{' + (a + b) + '}');
          const graph = await curve.getAttribute('d');
          assert.ok(graph.startsWith('M28.000 146.000') && graph.endsWith('L402.000 146.000'));
          const peak = (28 + 374 * law.mode).toFixed(3);
          assert.ok(graph.includes('L' + peak + ' 16.000'));
          assert.equal(await marker.getAttribute('cx'), peak);
          const meanX = (28 + 374 * law.mean).toFixed(3);
          assert.equal(await meanLine.getAttribute('x1'), meanX);
          assert.equal(await meanLine.getAttribute('x2'), meanX);
          const deviation = Math.sqrt(law.variance);
          assert.equal(await spread.getAttribute('x'), (28 + 374 * (law.mean - deviation)).toFixed(3));
          assert.equal(await spread.getAttribute('width'), (748 * deviation).toFixed(3));
          assert.equal(graph === initial, a === 1 && b === 3);
        }
        assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
        const wideMath = await page.locator('.chapter .katex-display').evaluateAll(nodes => nodes
          .filter(node => node.firstElementChild.scrollWidth > node.clientWidth + 2)
          .map(node => node.querySelector('annotation').textContent));
        assert.deepEqual(wideMath, [], 'As equações devem caber na largura de ' + width + ' px.');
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
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.equal(await fallback.locator('[id="tab:partilhas-finitas-micro"]').count(), 1);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Microcanônico: simetria, extremos, dispersão, quatro larguras, teclado e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
