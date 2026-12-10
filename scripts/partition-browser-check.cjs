const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { min, max, step, frame } = require('../assets/partition.cjs');

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'particao.html')).href;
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
        const bench = page.locator('#lab-particao');
        const coupling = bench.getByRole('slider', { name: 'Acoplamento dos spins' });
        const field = bench.getByRole('slider', { name: 'Campo no segundo spin' });
        const spin = bench.getByRole('combobox', { name: 'Spin observado' });
        const curve = bench.locator('[data-partition-curve]');
        const readMath = selector => bench.locator(selector).locator('annotation').textContent();
        const initialCurve = await curve.getAttribute('d');
        assert.ok(initialCurve.startsWith('M40.000 '));
        assert.equal(await coupling.inputValue(), '1');
        assert.equal(await field.inputValue(), '0');
        assert.equal(await spin.inputValue(), 'first');
        await coupling.press('Home');
        assert.equal(await coupling.inputValue(), String(min));
        let previousCurve = initialCurve;
        for (const [key, selected, index, label, meanKey, slopeKey] of [
          ['Home', 'first', 1, 'primeiro spin', 'mean', 'covariance'],
          ['End', 'second', 2, 'segundo spin', 'meanSecond', 'varianceSecond']
        ]) {
          await spin.press(key);
          assert.equal(await spin.inputValue(), selected);
          assert.match(await bench.getByRole('img').getAttribute('aria-label'), new RegExp('Média do ' + label));
          assert.equal(await bench.locator('[data-partition-curve-label]').textContent(), 'Média do ' + label);
          const newCurve = await curve.getAttribute('d');
          assert.notEqual(newCurve, previousCurve);
          previousCurve = newCurve;
          await field.fill('0');
          for (const [fieldKey, b] of [['ArrowRight', step], ['End', max], ['Home', min]]) {
            await field.press(fieldKey);
            assert.equal(await field.inputValue(), String(b));
            assert.equal(await curve.getAttribute('d'), newCurve);
            const state = frame(min, b);
            const plottedY = Number(await bench.locator('[data-partition-point]').getAttribute('cy'));
            assert.ok(Math.abs((92 - plottedY) / 76 - state[meanKey]) < 1e-12);
            const renderedSlope = await bench.locator('[data-partition-tangent]').evaluate(line => {
              const [x1, x2, y1, y2] = ['x1', 'x2', 'y1', 'y2'].map(attribute => Number(line.getAttribute(attribute)));
              return -(y2 - y1) / (x2 - x1) * (90 / 76);
            });
            assert.ok(Math.abs(renderedSlope - state[slopeKey]) < 1e-12);
            assert.ok((await readMath('[data-partition-mean]')).startsWith('m_' + index));
            assert.ok((await readMath('[data-partition-slope]')).includes('\\Sigma_{' + index + '2}'));
          }
        }
        await coupling.fill('0');
        await field.fill('0');
        assert.equal(await readMath('[data-partition-slope]'), '\\partial_b m_2=\\Sigma_{22}\\approx 1');
        assert.equal(await readMath('[data-partition-matrix]'), '\\Sigma\\approx\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}');
        await spin.press('Home');
        assert.equal(await readMath('[data-partition-slope]'), '\\partial_b m_1=\\Sigma_{12}\\approx 0');
        assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
        assert.equal(await page.locator('.chapter .katex-display').evaluateAll(displays =>
          displays.some(display => display.scrollWidth > display.clientWidth + 1)), false);
        assert.deepEqual(errors, []);
        if (width === 320) {
          const link = page.locator('a[href="flutuacoes.html#prop:matriz-covariancia"]');
          const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
          await popup.locator('[id="prop:matriz-covariancia"]').waitFor({ state: 'attached' });
          await popup.close();
        }
      } finally { await page.close(); }
    }
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-particao .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.locator('[id="tab:respostas-spins-particao"] + .math.display').isVisible(), true);
    assert.equal(await fallback.getByRole('slider', { name: 'Acoplamento dos spins' }).count(), 0);
    assert.equal(await fallback.getByRole('combobox', { name: 'Spin observado' }).count(), 0);
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Partição: as duas respostas, a matriz, o teclado, o link de covariância e a leitura sem JavaScript foram conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
