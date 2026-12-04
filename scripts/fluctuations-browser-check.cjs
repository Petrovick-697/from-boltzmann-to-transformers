const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { prepare, rational } = require('../assets/fluctuations.cjs');

const root = path.resolve(__dirname, '..');
const site = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
const output = path.join(root, 'tmp/flutuacoes/browser');
const url = pathToFileURL(path.join(site, 'flutuacoes.html')).href;
const measures = [
  { id: 'lab-flutuacoes', observed: [null], screenshot: 'mesma-media' },
  { id: 'lab-medida', observed: [0, 1], screenshot: 'variancia-condicional' },
];

function tex({ numerator, denominator }) {
  return denominator === 1n ? String(numerator) : `\\dfrac{${numerator}}{${denominator}}`;
}

function documentAudit() {
  const overflow = node => node.scrollWidth > node.clientWidth + 1;
  const wideMath = [...document.querySelectorAll('.math.display .katex-display')]
    .filter(overflow).map(node => ({
      width: node.scrollWidth,
      available: node.clientWidth,
      latex: node.querySelector('annotation')?.textContent,
    }));
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
  const bodyFont = getComputedStyle(document.body).fontSize;
  return {
    wideMath,
    pageOverflow: document.documentElement.scrollWidth > innerWidth,
    mathml: document.querySelectorAll('article .math .katex-mathml').length,
    unresolvedMath: document.querySelectorAll('.katex-error,.math:not(:has(.katex))').length,
    bodyFont,
    proofsUsingBodyFont: [...document.querySelectorAll('.proof')].every(node => getComputedStyle(node).fontSize === bodyFont),
    brokenAnchors: [...document.querySelectorAll('a[href^="#"]')].map(node => decodeURIComponent(node.hash.slice(1)))
      .filter(id => id && !document.getElementById(id)),
    duplicateIds: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))],
  };
}

async function setControls(bench, N, prior, observed) {
  await bench.evaluate((node, state) => {
    const change = (selector, value, event) => {
      const control = node.querySelector(selector);
      if (control.value === String(value)) return;
      control.value = String(value);
      control.dispatchEvent(new Event(event, { bubbles: true }));
    };
    change('[data-size]', state.N, 'change');
    change('[data-prior-input]', state.prior, 'input');
    if (state.observed !== null) change('[data-observed]', state.observed, 'change');
  }, { N, prior, observed });
}

async function readBench(bench) {
  return bench.evaluate(node => {
    const annotation = (root, selector) => root.querySelector(selector).querySelector('annotation').textContent;
    const bars = css => [...node.querySelectorAll(css)].map(bar => [
      Number(bar.dataset.count), bar.dataset.weight, Number(bar.getAttribute('height')),
    ]);
    const overflow = candidate => candidate.scrollWidth > candidate.clientWidth + 1;
    return {
      state: [Number(node.dataset.size), Number(node.dataset.prior), node.dataset.observed === '' ? null : Number(node.dataset.observed)],
      prior: annotation(node, '[data-prior]'),
      observation: node.querySelector('[data-observation-probability] annotation')?.textContent,
      results: Object.fromEntries([...node.querySelectorAll('[data-result]')]
        .map(item => [item.dataset.result, item.querySelector('annotation')?.textContent])),
      shares: [...node.querySelectorAll('[data-variance-share]')]
        .map(item => item.querySelector('annotation').textContent),
      shareWidths: [...node.querySelectorAll('[data-variance-segment]')]
        .map(item => Number.parseFloat(item.style.width)),
      labels: [...node.querySelectorAll('[data-x-axis] annotation')].map(item => item.textContent),
      rows: [...node.querySelectorAll('[data-probabilities] tr')]
        .map(row => [annotation(row, 'th'), annotation(row, 'td')]),
      bars: bars('.chart-bar'),
      outlines: bars('.chart-before'),
      meanX: Number(node.querySelector('.chart-mean').getAttribute('x1')),
      overflow: [...node.querySelectorAll('.fluctuations-controls, .fluctuations-results dd, .variance-fractions, .measurement-observation, .table-scroll')]
        .filter(overflow).map(item => item.className || item.dataset.result),
    };
  });
}

function checkBars(actual, law) {
  assert.equal(actual.length, law.weights.length);
  actual.forEach(([k, weight, height], i) => {
    assert.equal(k, i);
    assert.equal(weight, String(law.weights[i]));
    assert.ok(Math.abs(height / 260 - Number(law.weights[i]) / Number(law.total)) < 1e-14);
  });
}

async function checkState(bench, N, prior, observed) {
  await setControls(bench, N, prior, observed);
  const actual = await readBench(bench);
  const data = prepare(N, prior);
  const law = observed === null ? data.before : data.conditioned[observed];
  assert.deepEqual(actual.state, [N, prior, observed]);
  assert.equal(actual.prior, `a=${tex(data.prior)}`);
  const results = { mean: law.mean, variance: law.variance };
  if (observed === null) {
    results.covariance = data.covariance;
    results.fraction = data.varianceFraction;
    assert.deepEqual(actual.outlines, []);
    assert.deepEqual(actual.shares, []);
  } else {
    results.within = data.within;
    results.between = data.between;
    results.total = data.before.variance;
    assert.ok(actual.observation.endsWith(`=${tex(data.observationProbability)}`));
    checkBars(actual.outlines, data.before);
    const scaledTotal = 8n * BigInt(N);
    const scaledBetween = 8n + BigInt(prior) * BigInt(N - 1);
    const shares = [scaledTotal - scaledBetween, scaledBetween].map(value => rational(value, scaledTotal));
    assert.deepEqual(actual.shares, shares.map(tex));
    assert.equal(actual.shareWidths.length, shares.length);
    shares.forEach((share, i) => {
      const expectedWidth = 100 * Number(share.numerator) / Number(share.denominator);
      assert.ok(Math.abs(actual.shareWidths[i] - expectedWidth) < 1e-4);
    });
  }
  assert.deepEqual(Object.keys(actual.results), Object.keys(results));
  for (const [key, value] of Object.entries(results)) {
    assert.ok(actual.results[key]?.endsWith(`=${tex(value)}`), `${key}: ${actual.results[key]}`);
  }
  assert.deepEqual(actual.rows, law.probabilities.map((p, k) => [String(k), tex(p)]));
  assert.deepEqual(actual.labels, [0, N / 2, N].map(String));
  checkBars(actual.bars, law);
  const mean = Number(law.mean.numerator) / Number(law.mean.denominator);
  assert.ok(Math.abs(actual.meanX / 600 - (mean + 0.5) / (N + 1)) < 1e-14);
  assert.deepEqual(actual.overflow, [], `Bancada com rolagem horizontal: N=${N}, a=${prior}/8, b=${observed}`);
  return actual;
}

async function browserContext(browser, width, javaScriptEnabled = true) {
  const context = await browser.newContext({ viewport: { width, height: 960 }, javaScriptEnabled });
  await context.route('**/*', route => /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
  return context;
}

async function run() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375, 320]) {
      const context = await browserContext(browser, width);
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const audit = await page.evaluate(documentAudit);
        assert.equal(audit.pageOverflow, false);
        assert.equal(audit.unresolvedMath, 0);
        assert.equal(audit.bodyFont, width <= 375 ? '18px' : '19px');
        assert.equal(audit.proofsUsingBodyFont, true);
        assert.deepEqual(audit.brokenAnchors, []);
        assert.deepEqual(audit.duplicateIds, []);
        assert.ok(audit.mathml > 100);
        const xrefs = page.locator('.chapter a.xref');
        assert.ok(await xrefs.count() >= 4);
        for (const link of await xrefs.all()) {
          assert.equal(await link.getAttribute('target'), '_blank');
          assert.match(await link.getAttribute('rel'), /noopener/);
        }
        const toc = page.locator('#unit-contents');
        await toc.locator('summary').click();
        assert.ok(await toc.locator('a').count() >= 10);
        await toc.locator('summary').click();
        await page.screenshot({ path: path.join(output, `abertura-${width}.png`) });
        let states = 0;
        for (const entry of measures) {
          const bench = page.locator(`#${entry.id}`);
          await bench.locator('[data-fluctuations-interactive]').waitFor();
          assert.equal(await bench.getByRole('combobox', { name: 'Número de partículas' }).count(), 1);
          assert.equal(await bench.getByRole('slider', { name: /Peso da preparação compartilhada/ }).count(), 1);
          if (entry.observed[0] !== null) {
            assert.equal(await bench.getByRole('combobox', { name: 'Lado observado da primeira partícula' }).count(), 1);
            assert.equal(await bench.getByRole('figure', { name: 'Frações da variância total' }).count(), 1);
          }
          assert.equal(await bench.getByRole('img', { name: /probabilidades/i }).count(), 1);
          assert.equal(await bench.getByRole('status').count(), 1);
          await bench.screenshot({ path: path.join(output, `${entry.screenshot}-${width}.png`) });
          await bench.locator('summary').focus();
          await page.keyboard.press('Enter');
          assert.equal(await bench.getByRole('table').isVisible(), true);
          for (const N of [4, 8, 16, 32, 64]) {
            for (let prior = 0; prior <= 8; prior++) {
              for (const b of entry.observed) {
                const state = await checkState(bench, N, prior, b);
                if (N === 64 && prior === 8 && b === 1) {
                  assert.equal(state.results.variance, 'v_1=0');
                  assert.deepEqual(state.shareWidths, [0, 100]);
                  assert.deepEqual(state.rows[64], ['64', '1']);
                  assert.equal(state.bars.filter(bar => bar[2] > 0).length, 1);
                }
                states++;
              }
            }
          }
          await bench.locator('summary').click();
          await bench.screenshot({ path: path.join(output, `${entry.screenshot}-extremo-${width}.png`) });
          await bench.locator('[data-prior-input]').focus();
          await page.keyboard.press('ArrowLeft');
          assert.equal(await bench.locator('[data-prior-input]').inputValue(), '7');
          assert.equal(await bench.locator('[data-prior]').locator('annotation').textContent(), 'a=\\dfrac{7}{8}');
          assert.equal(await bench.locator('[data-prior-input]').getAttribute('aria-valuetext'), '87,5%');
        }
        assert.deepEqual(errors, []);
        const back = page.locator('.unit-nav a[href="probabilidade.html"]');
        await back.click();
        assert.match(page.url(), /\/probabilidade\.html$/);
        await page.locator('.unit-nav a[href="flutuacoes.html"]').click();
        assert.equal(page.url(), url);
        results.push({ width, states, ...audit });
      } finally {
        await context.close();
      }
    }
    const context = await browserContext(browser, 375, false);
    try {
      const page = await context.newPage();
      await page.goto(url);
      assert.ok(await page.locator('article .math .katex-mathml').count() > 100);
      assert.ok(await page.locator('.proof').count() >= 10);
      assert.equal(await page.locator('.occupancy-caption:visible').count(), 2);
      assert.equal(await page.locator('[data-fluctuations-interactive]:visible').count(), 0);
      assert.equal(await page.locator('a[href="flutuacoes.pdf"]').count(), 1);
    } finally {
      await context.close();
    }
    const summary = { results, noJavaScript: true };
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(JSON.stringify(results.map(({ width, states, mathml, wideMath }) =>
      ({ width, states, mathml, wideMath }))));
    assert.ok(results.every(result => result.wideMath.length === 0), 'Fórmulas largas: consultar tmp/flutuacoes/browser/results.json');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
