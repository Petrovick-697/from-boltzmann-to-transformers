const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { steps } = require('../assets/phase-space.cjs');

const root = path.resolve(__dirname, '..');
const site = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
const output = path.join(root, 'tmp/capitulo7/navegador');

function audit() {
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
  return {
    mathml: document.querySelectorAll('article .math .katex-mathml').length,
    unresolvedMath: document.querySelectorAll('.katex-error,.math:not(:has(.katex))').length,
    wideMath: [...document.querySelectorAll('article .math.display .katex-display')]
      .filter(node => node.scrollWidth > node.clientWidth + 1)
      .map(node => node.querySelector('annotation')?.textContent),
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    duplicateIds: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
    brokenLinks: [...document.querySelectorAll('a[href^="#"]')]
      .map(link => decodeURIComponent(link.hash.slice(1)))
      .filter(id => id && !document.getElementById(id)),
  };
}

async function explore(bench, total) {
  return bench.evaluate((node, total) => {
    const input = node.querySelector('input');
    const contour = node.querySelector('[data-phase-contour]');
    const preimage = node.querySelector('[data-phase-preimage]');
    const mean = node.querySelector('[data-phase-mean]');
    const marker = node.querySelector('[data-phase-state]');
    const pair = element => ['cx', 'cy'].map(name => Number(element.getAttribute(name)));
    const annotation = key => node.querySelector('[data-phase-' + key + '] annotation').textContent;
    return Array.from({ length: total + 1 }, (_, index) => {
      input.value = String(index);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const { a, b } = preimage.transform.baseVal.getItem(0).matrix;
      return {
        angle: Number(contour.getAttribute('transform').match(/^rotate\(([^ ]+)/)[1]),
        contour: pair(contour),
        mean: pair(mean),
        state: pair(marker),
        point: annotation('point'),
        variance: annotation('variance'),
        covariance: annotation('covariance'),
        energy: annotation('energy'),
        preimageNormal: [a, -b],
        rightProbability: annotation('right-probability'),
      };
    });
  }, total);
}

function checkStates(states) {
  states.forEach(({ angle, contour, mean, state, point, energy, variance, preimageNormal }, index) => {
    assert.equal(angle, 360 * index / steps);
    assert.deepEqual(contour, mean);
    assert.ok(Math.abs(Math.hypot(...state) - 3 / 2) < 1e-12);
    assert.ok(Math.abs(Math.hypot(...mean) - 1) < 1e-12);
    assert.match(point, /^\(Q,P\)\\approx\(/);
    assert.match(variance, /^\\operatorname\{Var\}\(Q\)\\approx/);
    assert.equal(energy, 'H/E_a=\\frac94');
    const tau = 2 * Math.PI * index / steps;
    const [normalQ, normalP] = preimageNormal;
    assert.ok(Math.abs(normalQ - Math.cos(tau)) < 1e-6);
    assert.ok(Math.abs(normalP - Math.sin(tau)) < 1e-6);
  });
  const first = states[0];
  const quarter = states[steps / 4];
  assert.deepEqual(first.state, [3 / 2, 0]);
  assert.deepEqual(quarter.state, [0, 3 / 2]);
  assert.equal(first.variance, '\\operatorname{Var}(Q)\\approx 0{,}25');
  assert.equal(quarter.variance, '\\operatorname{Var}(Q)\\approx 0{,}0625');
  assert.match(states[steps / 8].covariance, /^\\operatorname\{Cov\}\(Q,P\)\\approx -/);
  assert.equal(quarter.covariance, '\\operatorname{Cov}(Q,P)\\approx 0');
  const probability = '\\mathbb{P}(Q>0)\\approx ';
  assert.equal(first.rightProbability, probability + '97{,}725\\,\\%');
  assert.equal(quarter.rightProbability, probability + '50\\,\\%');
  assert.equal(states[steps / 2].rightProbability, probability + '2{,}275\\,\\%');
  assert.deepEqual(states.at(-1).state, first.state);
}

async function main() {
  const { documents } = await import('./documents.mjs');
  const chapter = documents.find(entry => entry.id === 'mecanica');
  assert.ok(chapter, 'Capítulo de mecânica ausente do registro.');
  const url = pathToFileURL(path.join(site, chapter.html)).href;
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375, 360, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 960 } });
      try {
        await context.route(/^https?:/, route => route.abort());
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-fases');
        await bench.locator('[data-phase-interactive]').waitFor({ state: 'visible' });
        const report = await page.evaluate(audit);
        assert.equal(report.horizontalOverflow, false, 'Rolagem horizontal em ' + width + ' px.');
        assert.equal(report.unresolvedMath, 0);
        assert.ok(report.mathml > 0);
        assert.deepEqual(report.brokenLinks, []);
        assert.deepEqual(report.duplicateIds, []);
        const slider = bench.getByRole('slider', { name: 'Fração do período' });
        assert.equal(await slider.inputValue(), '0');
        const states = await explore(bench, steps);
        checkStates(states);
        await slider.press('Home');
        assert.equal(await slider.inputValue(), '0');
        await slider.press('End');
        assert.equal(await slider.inputValue(), String(steps));
        await bench.getByRole('button', { name: 'Quarto de período' }).click();
        assert.equal(await slider.inputValue(), String(steps / 4));
        assert.equal(await slider.getAttribute('aria-valuetext'), steps / 4 + ' de ' + steps + ' partes do período');
        await bench.screenshot({ path: path.join(output, 'bancada-' + width + '.png') });
        if (width === 320) {
          // Uma métrica de fonte alternativa não deve forçar a citação para fora da página.
          await page.evaluate(() => document.documentElement.style.setProperty('--body', 'Arial, sans-serif'));
          const fallback = await page.evaluate(audit);
          assert.equal(fallback.horizontalOverflow, false, 'Rolagem horizontal com a fonte alternativa.');
          await page.evaluate(() => document.documentElement.style.removeProperty('--body'));
        }
        assert.deepEqual(errors, []);
        if (width === 375) {
          const link = page.locator('a[href="flutuacoes.html#prop:matriz-covariancia"]');
          const [destination] = await Promise.all([page.waitForEvent('popup'), link.click()]);
          try {
            await destination.waitForURL('**/flutuacoes.html#prop:matriz-covariancia');
            assert.equal(await destination.locator('[id="prop:matriz-covariancia"]').count(), 1);
          } finally {
            await destination.close();
          }
        }
        await page.locator('.unit-nav a[href="' + chapter.previous + '"]').click();
        await page.waitForURL('**/' + chapter.previous);
        await page.locator('a.next-unit[href="' + chapter.html + '"]').click();
        await page.waitForURL('**/' + chapter.html);
        results.push({ width, states: states.length, ...report });
      } finally {
        await context.close();
      }
    }

    const context = await browser.newContext({
      javaScriptEnabled: false, viewport: { width: 375, height: 960 },
    });
    try {
      await context.route(/^https?:/, route => route.abort());
      const page = await context.newPage();
      await page.goto(url);
      assert.equal(await page.locator('[data-phase-interactive]').isVisible(), false);
      assert.equal(await page.locator('#lab-fases .occupancy-caption').isVisible(), true);
      assert.equal(await page.locator('#resultados-posicao-fases table').isVisible(), true);
      assert.ok(await page.locator('article .math .katex-mathml').count() > 0);
      assert.equal(await page.locator('.downloads a[href="' + chapter.pdf + '"]').count(), 1);
    } finally {
      await context.close();
    }

    console.log(JSON.stringify({ results, noJavaScript: true }));
    assert.ok(results.every(report => report.wideMath.length === 0), 'Há fórmulas maiores que a caixa.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
