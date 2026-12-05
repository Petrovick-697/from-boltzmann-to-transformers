const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const site = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
const output = path.join(root, 'tmp/capitulo6/navegador');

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

async function explore(bench) {
  return bench.evaluate(node => {
    const input = node.querySelector('input');
    const line = node.querySelector('[data-variational-slice]');
    const marker = node.querySelector('[data-variational-minimum]');
    const entropy = node.querySelector('[data-variational-entropy-marker]');
    const center = node.querySelector('[data-variational-reference]');
    const coordinates = (element, names) => names.map(name => Number(element.getAttribute(name)));
    const annotation = key => node.querySelector('[data-variational-' + key + '] annotation').textContent;
    return Array.from({ length: 41 }, (_, index) => {
      const mean = index / 20;
      input.value = String(mean);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const translation = entropy.transform.baseVal.getItem(0).matrix;
      return {
        mean,
        law: annotation('law'),
        entropyLaw: annotation('entropy-law'),
        distance: annotation('distance'),
        line: coordinates(line, ['x1', 'y1', 'x2', 'y2']),
        marker: coordinates(marker, ['cx', 'cy']),
        entropyMarker: [translation.e, translation.f],
        center: coordinates(center, ['cx', 'cy']),
      };
    });
  });
}

function checkStates(states) {
  for (const { mean, law, entropyLaw, distance, line: [x1, y1, x2, y2], marker, entropyMarker } of states) {
    assert.match(law, /^p_\\star\\approx\(/);
    assert.match(entropyLaw, /^p_H\\approx\(/);
    assert.match(distance, /\\approx|=0$/);
    // O SVG arredonda as coordenadas das transformações.
    const length = Math.hypot(x2 - x1, y2 - y1);
    for (const [x, y] of [marker, entropyMarker]) {
      const cross = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
      const dot = (x - x1) * (x - x2) + (y - y1) * (y - y2);
      assert.ok(Math.abs(cross) <= 1e-4 * length && dot < 1e-4, 'Marcador fora do corte, média ' + mean);
    }
  }
  assert.equal(states[0].law, 'p_\\star\\approx(1,\\,0,\\,0)');
  assert.equal(states[5].law, 'p_\\star\\approx(0{,}75,\\,0{,}25,\\,0)');
  assert.equal(states[5].entropyLaw, 'p_H\\approx(0{,}788,\\,0{,}174,\\,0{,}038)');
  assert.notDeepEqual(states[5].entropyMarker, states[5].marker);
  assert.equal(states[35].law, 'p_\\star\\approx(0,\\,0{,}25,\\,0{,}75)');
  assert.equal(states[40].law, 'p_\\star\\approx(0,\\,0,\\,1)');
  assert.deepEqual(states[20].marker, states[20].center);
  assert.equal(states[20].distance, '\\|p_\\star-r\\|=0');
}

async function main() {
  const { documents } = await import('./documents.mjs');
  const chapter = documents.find(entry => entry.id === 'variacional');
  assert.ok(chapter, 'Capítulo variacional ausente do registro.');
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
        const bench = page.locator('#lab-variacional');
        await bench.locator('[data-variational-interactive]').waitFor({ state: 'visible' });
        const report = await page.evaluate(audit);
        assert.equal(report.horizontalOverflow, false, 'Rolagem horizontal em ' + width + ' px.');
        assert.equal(report.unresolvedMath, 0);
        assert.ok(report.mathml > 0);
        assert.deepEqual(report.brokenLinks, []);
        assert.deepEqual(report.duplicateIds, []);
        const slider = bench.getByRole('slider', { name: 'Média prescrita' });
        assert.equal(await slider.inputValue(), '1');
        const states = await explore(bench);
        checkStates(states);
        await slider.press('Home');
        assert.equal(await slider.inputValue(), '0');
        await slider.press('End');
        assert.equal(await slider.inputValue(), '2');
        await bench.getByRole('button', { name: 'Voltar ao centro' }).click();
        assert.equal(await slider.inputValue(), '1');
        await slider.fill('0.25');
        assert.equal(await slider.getAttribute('aria-valuetext'), '0,25');
        await bench.screenshot({ path: path.join(output, 'bancada-' + width + '.png') });
        assert.deepEqual(errors, []);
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
      assert.equal(await page.locator('[data-variational-interactive]').isVisible(), false);
      assert.equal(await page.locator('#lab-variacional .occupancy-caption').isVisible(), true);
      assert.equal(await page.locator('#resultados-corte-variacional table').isVisible(), true);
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
