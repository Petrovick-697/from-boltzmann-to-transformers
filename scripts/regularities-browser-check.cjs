const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { prepare, cumulativeAt } = require('../assets/regularities.cjs');

const root = path.resolve(__dirname, '..');
const site = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
const output = path.join(root, 'tmp/regularidades/browser');
const url = pathToFileURL(path.join(site, 'regularidades.html')).href;
const layoutOnly = process.argv.includes('--layout-only');

function audit() {
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
  const bodyFont = getComputedStyle(document.body).fontSize;
  return {
    wideMath: [...document.querySelectorAll('article .math.display .katex-display')]
      .filter(node => node.scrollWidth > node.clientWidth + 1)
      .map(node => [node.scrollWidth, node.clientWidth, node.querySelector('annotation')?.textContent]),
    pageOverflow: document.documentElement.scrollWidth > innerWidth,
    mathml: document.querySelectorAll('article .math .katex-mathml').length,
    unresolvedMath: document.querySelectorAll('.katex-error,.math:not(:has(.katex))').length,
    bodyFont,
    brokenAnchors: [...document.querySelectorAll('a[href^="#"]')]
      .map(node => decodeURIComponent(node.hash.slice(1)))
      .filter(id => id && !document.getElementById(id)),
    duplicateIds: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))],
    proofsUsingBodyFont: [...document.querySelectorAll('.proof')]
      .every(node => getComputedStyle(node).fontSize === bodyFont),
  };
}

async function setControls(bench, N, prior, epsilon, scale, preparation = 'mixture') {
  return bench.evaluate((node, inputs) => {
    for (const [id, value] of Object.entries(inputs)) {
      node.querySelector('#regularities-' + id).value = String(value);
    }
    node.querySelector('#regularities-preparation').dispatchEvent(new Event('change', { bubbles: true }));
    const annotation = node => node.querySelector('annotation')?.textContent;
    return {
      cdfPath: node.querySelector('.regularities-cdf').getAttribute('d'),
      hasGaussian: Boolean(node.querySelector('.regularities-normal')),
      bandWidth: Number(node.querySelector('.regularities-band')?.getAttribute('width') || 0),
      ticks: [...node.querySelectorAll('[data-regularities-x] annotation')].map(node => node.textContent),
      values: Object.fromEntries([...node.querySelectorAll('[data-regularities-value]')]
        .map(dd => [dd.dataset.regularitiesValue, annotation(dd)])),
      table: [...node.querySelectorAll('tbody tr')].map(row => [...row.cells].map(annotation)),
      outside: !node.querySelector('[data-regularities-outside]').hidden,
      priorAnnounced: node.querySelector('#regularities-prior').getAttribute('aria-valuetext'),
      priorDisabled: node.querySelector('#regularities-prior').disabled,
      priorHidden: node.querySelector('#regularities-prior').hidden,
      weightLabelHidden: node.querySelector('[data-regularities-weight-label]').hidden,
      overflow: [...node.querySelectorAll('dl dd, th, td, select, .table-scroll')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.textContent),
    };
  }, { size: N, prior, epsilon, scale, preparation });
}

function checkNumber(rendered, symbol, expected) {
  assert.ok(rendered.startsWith(symbol), rendered);
  const tail = rendered.slice(symbol.length).replace(/^=/, '');
  const approx = tail.startsWith('\\approx ');
  if (approx) {
    const [mantissa, exponent = '0'] = tail.slice('\\approx '.length)
      .replace('{,}', '.').replace(/}/g, '').split('\\times10^{');
    const value = Number(mantissa) * 10 ** Number(exponent);
    const reference = typeof expected === 'number' ? expected
      : Number(expected.numerator) / Number(expected.denominator);
    assert.ok(Math.abs(value - reference) <= Math.max(reference * 0.00051, 1e-15), rendered);
  } else {
    const terms = tail.match(/^\\dfrac\{(\d+)\}\{(\d+)\}$/);
    const numerator = BigInt(terms ? terms[1] : tail);
    const denominator = BigInt(terms ? terms[2] : 1);
    if (typeof expected === 'number') {
      assert.equal(Number(numerator) / Number(denominator), expected);
    } else {
      assert.equal(numerator * expected.denominator, expected.numerator * denominator, rendered);
    }
  }
}

function checkState(state, N, prior, epsilon, scale, preparation = 'mixture') {
  const law = prepare(N, prior, epsilon, preparation);
  const parity = preparation === 'even-parity';
  const scaled = scale === 'scaled';
  const lo = scaled ? -4 : 0;
  const hi = scaled ? 4 : 1;
  const ticks = scaled ? [-4, -2, 0, 2, 4] : [0, 0.25, 0.5, 0.75, 1];
  const labels = scaled ? ticks.map(String) : ['0', '\\dfrac14', '\\dfrac12', '\\dfrac34', '1'];
  assert.deepEqual(state.ticks, labels);
  assert.equal(state.hasGaussian, scaled);
  assert.equal(state.bandWidth, scaled ? 0 : 1200 / epsilon);
  assert.equal(state.outside, scaled);
  assert.deepEqual(state.overflow, []);
  assert.equal(state.priorDisabled, parity);
  assert.equal(state.priorHidden, parity);
  assert.equal(state.weightLabelHidden, parity);
  if (!parity) assert.match(state.priorAnnounced, /%/);
  const tailSymbol = parity ? 'p_{N,\\mathrm{P}}(\\varepsilon)' : 'p_{N,a}(\\varepsilon)';
  checkNumber(state.values.tail, tailSymbol, law.toleranceTail);
  checkNumber(state.values.variance, scaled ? '\\operatorname{Var}(Z_N)' : '\\operatorname{Var}(R_N)',
    scaled ? law.varianceScaled : law.varianceFraction);
  checkNumber(state.values.chebyshev, 'B_{\\mathrm{Ch}}', law.chebyshev);
  checkNumber(state.values.exponential, 'B_{\\mathrm{exp}}', law.exponential);
  if (scaled) checkNumber(state.values.outside, '\\mathbb P(|Z_N|>4)', law.outsideWindow);
  assert.equal(state.table.length, 5);
  state.table.forEach((row, i) => {
    assert.equal(row[0], labels[i]);
    assert.equal(row.length, scaled ? 3 : 2);
    checkNumber(row[1], '', cumulativeAt(law, scale, ticks[i]));
  });

  const drawn = [...state.cdfPath.matchAll(/H([\d.]+) V([\d.]+)/g)];
  const visible = law.points.filter(point => point[scale] >= lo && point[scale] <= hi && point.weight > 0n);
  assert.equal(drawn.length, visible.length);
  const before = law.points.findLast(point => point[scale] < lo)?.cumulative ?? 0n;
  const y = weight => 260 * (1 - Number(weight) / Number(law.total));
  assert.ok(Math.abs(Number(state.cdfPath.match(/^M0 ([\d.]+)/)[1]) - y(before)) < 0.00051);
  for (const [i, point] of visible.entries()) {
    assert.ok(Math.abs(Number(drawn[i][1]) - 600 * (point[scale] - lo) / (hi - lo)) < 0.00051);
    assert.ok(Math.abs(Number(drawn[i][2]) - y(point.cumulative)) < 0.00051);
  }
  assert.ok(state.cdfPath.endsWith('H600'));
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 960 } });
      await context.route(/^https?:/, route => route.abort());
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(url);
      const bench = page.locator('#lab-regularidades');
      await bench.locator('[data-regularities-interactive]').waitFor({ state: 'visible', timeout: 5000 });
      await page.evaluate(() => document.fonts.ready);
      const info = await page.evaluate(audit);
      assert.equal(info.pageOverflow, false);
      assert.equal(info.unresolvedMath, 0);
      assert.ok(info.mathml >= 250);
      assert.equal(info.bodyFont, width <= 375 ? '18px' : '19px');
      assert.equal(info.proofsUsingBodyFont, true);
      assert.deepEqual(info.brokenAnchors, []);
      assert.deepEqual(info.duplicateIds, []);
      let states = 0;
      if (!layoutOnly) {
        await page.screenshot({ path: path.join(output, `abertura-${width}.png`) });
        await bench.locator('summary').click();
        for (const scale of ['fraction', 'scaled']) {
          for (const N of [4, 8, 16, 32, 64, 128, 256]) {
            for (let prior = 0; prior <= 8; prior++) {
              for (const epsilon of [4, 8, 16]) {
                const state = await setControls(bench, N, prior, epsilon, scale);
                checkState(state, N, prior, epsilon, scale);
                states++;
              }
            }
            for (const epsilon of [4, 8, 16]) {
              const state = await setControls(bench, N, 7, epsilon, scale, 'even-parity');
              checkState(state, N, 7, epsilon, scale, 'even-parity');
              states++;
            }
          }
        }
        await bench.locator('summary').click();
        for (const [name, N, a, d, scale] of [
          ['fracao', 16, 0, 4, 'fraction'],
          ['desvio', 128, 0, 8, 'scaled'],
          ['compartilhada', 256, 8, 8, 'scaled'],
        ]) {
          await setControls(bench, N, a, d, scale);
          await bench.screenshot({ path: path.join(output, `${name}-${width}.png`) });
        }
        await bench.locator('#regularities-prior').press('ArrowLeft');
        assert.equal(await bench.locator('#regularities-prior').inputValue(), '7');
        assert.equal(await bench.locator('#regularities-prior').getAttribute('aria-valuetext'), '87,5%');
        const preparation = bench.getByRole('combobox', { name: 'Preparação', exact: true });
        // Seleção pelo nome também funciona no seletor nativo do macOS.
        await preparation.press('c');
        assert.equal(await preparation.inputValue(), 'even-parity');
        assert.equal(await bench.locator('#regularities-prior').isVisible(), false);
        assert.equal(await bench.locator('#regularities-prior').isDisabled(), true);
        await bench.screenshot({ path: path.join(output, `paridade-${width}.png`) });
        // Restaurar sem depender do intervalo nativo da busca por prefixo.
        await preparation.selectOption('mixture');
        assert.equal(await preparation.inputValue(), 'mixture');
        assert.equal(await bench.locator('#regularities-prior').isVisible(), true);
        assert.equal(await bench.locator('#regularities-prior').inputValue(), '7');
        assert.equal(await bench.locator('#regularities-prior').getAttribute('aria-valuetext'), '87,5%');
        await bench.locator('#regularities-scale').selectOption('fraction');
        assert.equal(await bench.locator('.regularities-normal').count(), 0);
        const links = page.locator('article a.xref');
        assert.ok(await links.count() >= 5);
        for (const link of await links.all()) assert.equal(await link.getAttribute('target'), '_blank');
        await page.locator('.unit-nav a[href="flutuacoes.html"]').click();
        await page.waitForURL('**/flutuacoes.html');
        await page.locator('.unit-nav a[href="regularidades.html"]').click();
        await page.waitForURL('**/regularidades.html');
      }
      assert.deepEqual(errors, []);
      results.push({ width, states, ...info });
      await context.close();
    }
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 960 } });
    await context.route(/^https?:/, route => route.abort());
    const page = await context.newPage();
    await page.goto(url);
    assert.ok(await page.locator('article .katex-mathml').count() >= 250);
    assert.ok(await page.locator('.proof').count() >= 6);
    assert.equal(await page.locator('[data-regularities-interactive]').isVisible(), false);
    await context.close();
    const evidence = { results, noJavaScript: true };
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(evidence, null, 2) + '\n');
    console.log(JSON.stringify(evidence));
    assert.ok(results.every(info => info.wideMath.length === 0), 'Há fórmulas maiores que a caixa.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
