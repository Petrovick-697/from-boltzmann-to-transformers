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
    for (const width of [320, 360, 375, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
      try {
        await page.route(/^https?:/, route => route.abort());
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-canonico');
        const slider = bench.getByRole('slider', { name: 'Partículas do reservatório' });
        const selection = bench.getByRole('combobox', { name: 'Aproximação' });
        const reading = key => bench.locator('[data-canonical-' + key + '] annotation').textContent();
        const fractions = kind => bench.locator('[data-canonical-bar="' + kind + '"]').evaluateAll(
          bars => bars.map(bar => Number(bar.getAttribute('height')) / 150)
        );
        assert.equal(await slider.inputValue(), String(min));
        assert.equal((await fractions('finite'))[2], 0);
        assert.ok((await reading('finite')).endsWith('=0'));
        assert.equal(await selection.inputValue(), 'limit');
        for (const [key, particles] of [['ArrowRight', min + step], ['End', max], ['Home', min]]) {
          await slider.press(key);
          assert.equal(await slider.inputValue(), String(particles));
        }
        for (const [method, order] of [['limit', '1'], ['quadratic', '2']]) {
          await selection.selectOption(method);
          for (const particles of [min, min + step, 16, max]) {
            await slider.fill(String(particles));
            const state = frame(particles);
            assert.equal(await slider.getAttribute('aria-valuetext'), particles + ' partículas no reservatório');
            assert.equal(await reading('total'), 'U/\\varepsilon=' + state.capacity);
            assert.equal(await reading('beta'), '\\beta\\varepsilon=1');
            assert.ok((await reading('distance')).startsWith('d_{\\mathrm{TV}}(P,Q_' + order + ')'));
            const rounded = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 5 });
            assert.ok((await reading('distance')).endsWith(rounded.format(state.distances[method]).replace(',', '{,}')));
            const finite = await fractions('finite');
            const approximation = await fractions('approximation');
            assert.equal(finite.length, 3);
            assert.equal(approximation.length, 3);
            finite.forEach((value, index) => assert.ok(Math.abs(value - state.finite[index]) < 1e-12));
            approximation.forEach((value, index) => assert.ok(Math.abs(value - state[method][index]) < 1e-12));
            assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
          }
        }
        await slider.press('Home');
        assert.equal((await fractions('finite'))[2], 0);
        assert.ok((await fractions('approximation'))[2] > 0);
        assert.equal(await bench.locator('[data-canonical-legend]').textContent(), 'Aproximação quadrática');
        const wideMath = await page.locator('.chapter .katex-display').evaluateAll(nodes => nodes
          .filter(node => node.firstElementChild.scrollWidth > node.clientWidth + 2)
          .map(node => node.querySelector('annotation').textContent));
        assert.deepEqual(wideMath, [], 'As equações devem caber na largura de ' + width + ' px.');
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
    assert.equal(await fallback.getByRole('combobox', { name: 'Aproximação' }).count(), 0);
    assert.equal(await fallback.locator('[id="tab:erro-banho-canonico"]').count(), 1);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Canônico: aproximações linear e quadrática, corte, distância, quatro larguras, teclado e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
