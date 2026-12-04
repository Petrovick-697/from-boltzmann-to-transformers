const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { sizes, profile, verticalLimit } = require('../assets/entropy.cjs');

const root = path.resolve(__dirname, '..');
const site = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
const output = path.join(root, 'tmp/entropia/browser');

function audit() {
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
  return {
    mathml: document.querySelectorAll('article .math .katex-mathml').length,
    unresolvedMath: document.querySelectorAll('.katex-error,.math:not(:has(.katex))').length,
    wideMath: [...document.querySelectorAll('article .math.display .katex-display')]
      .filter(node => node.scrollWidth > node.clientWidth + 1)
      .map(node => ({
        width: node.scrollWidth, available: node.clientWidth,
        latex: node.querySelector('annotation')?.textContent,
      })),
    pageOverflow: document.documentElement.scrollWidth > innerWidth,
    duplicateIds: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))],
    danglingAnchors: [...document.querySelectorAll('a[href^="#"]')]
      .map(anchor => decodeURIComponent(anchor.hash.slice(1)))
      .filter(id => id && !document.getElementById(id)),
  };
}

async function measure(bench, k) {
  return bench.evaluate((node, selected) => {
    const input = node.querySelector('#entropy-count');
    input.value = String(selected);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const number = node.querySelector('[data-entropy-value="count"]');
    const read = key => node.querySelector('[data-entropy-value="' + key + '"] annotation').textContent;
    const marker = node.querySelector('[data-entropy-current]');
    const gap = node.querySelector('[data-entropy-gap]');
    return {
      fraction: read('fraction'),
      finite: read('finite'),
      limit: read('limit'),
      gap: read('gap'),
      mass: read('mass'),
      massOverflow: [...node.querySelectorAll('[data-entropy-value="mass"], [data-entropy-formula="bias"]')]
        .some(item => item.scrollWidth > item.clientWidth + 1),
      max: Number(input.max),
      announced: input.getAttribute('aria-valuetext'),
      count: [...number.querySelectorAll('annotation')].map(child => child.textContent).join(''),
      countLabel: number.getAttribute('aria-label'),
      countOverflow: number.scrollWidth > number.clientWidth + 1,
      marker: [Number(marker.getAttribute('cx')), Number(marker.getAttribute('cy'))],
      gapEnd: Number(gap.getAttribute('y2')),
    };
  }, k);
}

function checkReadout(readout, N, row) {
  assert.equal(readout.max, N);
  assert.equal(readout.announced, row.k + ' de ' + N + ' à esquerda');
  assert.equal(readout.fraction, 'q=\\dfrac{' + row.k + '}{' + N + '}');
  assert.equal(readout.count, String(row.multiplicity));
  assert.equal(readout.countLabel, readout.count);
  assert.equal(readout.countOverflow, false);
  assert.equal(readout.massOverflow, false);
  const yOf = value => 260 * (1 - value / verticalLimit);
  assert.deepEqual(readout.marker, [600 * row.fraction, yOf(row.logPerParticle)]);
  assert.equal(readout.gapEnd, yOf(row.entropy));
  for (const [label, expected] of [[readout.finite, row.logPerParticle],
    [readout.limit, row.entropy], [readout.gap, row.gap]]) {
    if (!expected) {
      assert.equal(label, '0');
      continue;
    }
    assert.ok(label.startsWith('\\approx '));
    const approximate = Number(label.slice('\\approx '.length).replace('{,}', '.'));
    assert.ok(Math.abs(approximate - expected) <= 0.00000501, label);
  }
  const expression = '\\mathbb{P}_q(K=k)';
  if (row.k === 0 || row.k === N) {
    assert.equal(readout.mass, expression + '=1');
  } else if (N === 4 && row.k === 2) {
    assert.equal(readout.mass, expression + '=\\dfrac{3}{8}');
  } else if (N === 8 && row.k === 4) {
    assert.equal(readout.mass, expression + '=\\dfrac{35}{128}');
  } else {
    const approximatePrefix = expression + '\\approx ';
    assert.ok(readout.mass.startsWith(approximatePrefix));
    const approximate = Number(readout.mass.slice(approximatePrefix.length).replace('{,}', '.'));
    assert.ok(Math.abs(approximate - row.matchedMass) <= 0.00000501, readout.mass);
  }
}

async function main() {
  const { documents } = await import('./documents.mjs');
  const chapter = documents.find(entry => entry.id === 'entropia');
  assert.ok(chapter, 'Capítulo de entropia ausente do registro da edição.');
  const url = pathToFileURL(path.join(site, chapter.html)).href;
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375, 360, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 960 } });
      try {
        // Todos os recursos necessários devem funcionar localmente.
        await context.route(/^https?:/, route => route.abort());
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-entropia');
        await bench.locator('[data-entropy-interactive]').waitFor({ state: 'visible' });
        const report = await page.evaluate(audit);
        assert.equal(report.pageOverflow, false, 'Rolagem horizontal em ' + width + ' px.');
        assert.equal(report.unresolvedMath, 0);
        assert.ok(report.mathml > 0);
        assert.deepEqual(report.danglingAnchors, []);
        assert.deepEqual(report.duplicateIds, []);
        await page.screenshot({ path: path.join(output, 'abertura-' + width + '.png') });
        const particles = bench.getByRole('combobox', { name: 'Número de partículas' });
        const left = bench.getByRole('slider', { name: 'Partículas à esquerda' });
        assert.equal(await particles.inputValue(), '16');
        assert.equal(await left.inputValue(), '8');
        let states = 0;
        for (const N of sizes) {
          const rows = profile(N);
          await particles.selectOption(String(N));
          assert.equal(await bench.locator('[data-entropy-points] circle').count(), N + 1);
          for (const k of new Set([0, 1, N / 4, N / 2, N - 1, N])) {
            checkReadout(await measure(bench, k), N, rows[k]);
            states++;
          }
        }
        await left.press('Home');
        assert.equal(await left.inputValue(), '0');
        await left.press('End');
        assert.equal(await left.inputValue(), '256');
        await bench.getByRole('button', { name: 'Divisão igual' }).click();
        assert.equal(await left.inputValue(), '128');
        await particles.selectOption('8');
        assert.equal(await left.inputValue(), '4');
        await measure(bench, 1);
        await particles.selectOption('256');
        assert.equal(await left.inputValue(), '32');
        await bench.getByRole('button', { name: 'Divisão igual' }).click();
        await bench.screenshot({ path: path.join(output, 'bancada-' + width + '.png') });
        assert.deepEqual(errors, []);
        await page.locator('.unit-nav a[href="regularidades.html"]').click();
        await page.waitForURL('**/regularidades.html');
        await page.locator('a.next-unit[href="' + chapter.html + '"]').click();
        await page.waitForURL('**/' + chapter.html);
        results.push({ width, states, ...report });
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
      assert.equal(await page.locator('[data-entropy-interactive]').isVisible(), false);
      assert.equal(await page.locator('#lab-entropia .occupancy-caption').isVisible(), true);
      assert.ok(await page.locator('article .math .katex-mathml').count() > 0);
      assert.equal(await page.locator('.downloads a[href="' + chapter.pdf + '"]').count(), 1);
    } finally {
      await context.close();
    }
    const evidence = { results, noJavaScript: true };
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(evidence, null, 2) + '\n');
    console.log(JSON.stringify(evidence));
    assert.ok(results.every(report => report.wideMath.length === 0), 'Há fórmulas maiores que a caixa.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
