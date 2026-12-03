const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'tmp/probabilidade/browser');
const url = pathToFileURL(path.join(root, 'dist/probabilidade.html')).href;
fs.mkdirSync(output, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 960 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', route => /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
      await page.goto(url);
      await page.locator('[data-bayes-interactive]').waitFor({ state: 'visible' });
      assert.equal(await page.locator('.katex-error').count(), 0);
      assert.equal(await page.locator('.math:not(:has(.katex))').count(), 0);
      assert.equal(await page.locator('.proof').evaluateAll(nodes => nodes.every(node => getComputedStyle(node).fontSize === getComputedStyle(document.body).fontSize)), true);
      const missingAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(a => decodeURIComponent(a.hash.slice(1))).filter(id => id && !document.getElementById(id)));
      assert.deepEqual(missingAnchors, []);
      const duplicateIds = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id).filter((id, i, ids) => ids.indexOf(id) !== i));
      assert.deepEqual(duplicateIds, []);
      const xrefs = page.locator('article a[href^="#prop:"],article a[href^="#def:"]');
      assert.ok(await xrefs.count() > 0);
      for (const link of await xrefs.all()) assert.equal(await link.getAttribute('target'), '_blank');
      await page.screenshot({ path: path.join(output, `abertura-${width}.png`) });

      let states = 0;
      for (let prior = 0; prior <= 8; prior += 1) {
        await page.locator('#bayes-prior').evaluate((node, value) => { node.value = String(value); node.dispatchEvent(new Event('input', { bubbles: true })); }, prior);
        for (let n = 0; n <= 4; n += 1) {
          await page.locator('#bayes-count').selectOption(String(n));
          const isNull = prior === 8 && n > 0 && n < 4;
          assert.equal(await page.locator('#lab-bayes').getAttribute('data-observation-null'), String(isNull));
          const selectedCount = await page.locator('.bayes-axis [data-selected="true"] annotation').textContent();
          assert.equal(selectedCount, String(n));
          if (isNull) {
            const heights = await page.locator('[data-bayes-columns] rect').evaluateAll(segments => (
              segments.map(segment => Number(segment.getAttribute('height')))
            ));
            assert.deepEqual(heights.slice(2 * n, 2 * n + 2), [0, 0]);
          }
          for (const id of ['I', 'C']) {
            const value = await page.locator(`[data-hypothesis="${id}"] [data-value="posterior"] annotation`).textContent();
            if (isNull) assert.equal(value, '\\text{indefinida}');
            if (!isNull && id === 'C' && prior === 0) assert.equal(value, '0');
          }
          if (prior === 4 && n === 4) {
            assert.equal(await page.locator('[data-bayes-observation] annotation').textContent(), 'p_a(4)=\\dfrac{9}{32}');
            assert.equal(await page.locator('[data-hypothesis="C"] [data-value="posterior"] annotation').textContent(), '\\dfrac{8}{9}');
            const endpoints = await page.locator('[data-bayes-columns] rect').evaluateAll(segments => (
              segments.slice(-2).map(segment => ['y', 'height'].map(name => Number(segment.getAttribute(name))))
            ));
            assert.deepEqual(endpoints, [[124, 4], [92, 32]]);
            assert.match(await page.locator('#bayes-plot-desc').textContent(), /Contagem 4, total 9\/32, independente 1\/32 e compartilhada 1\/4\./);
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Rolagem horizontal em ${width}px, a=${prior}/8, k=${n}`);
          states += 1;
        }
      }
      const wideMath = await page.locator('.math.display .katex-display').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.closest('.math').querySelector('annotation')?.textContent));
      await page.locator('#bayes-count').selectOption('2');
      assert.equal(await page.locator('#lab-bayes').getAttribute('data-observation-null'), 'true');
      await page.locator('#lab-bayes').screenshot({ path: path.join(output, `bancada-nula-${width}.png`) });
      await page.locator('#bayes-prior').evaluate(node => { node.value = '4'; node.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.locator('#bayes-count').selectOption('4');
      await page.locator('#lab-bayes').screenshot({ path: path.join(output, `bancada-${width}.png`) });
      await page.locator('#bayes-prior').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#bayes-prior').inputValue(), '5');
      assert.equal(await page.locator('[data-bayes-prior] annotation').textContent(), 'a=\\dfrac{5}{8}');
      assert.deepEqual(errors, []);
      results.push({ width, states, wideMath, renderedMath: await page.locator('.katex').count(), errors });
      await context.close();
    }
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 960 } });
    const page = await context.newPage();
    await page.route('**/*', route => /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
    await page.goto(url);
    assert.ok(await page.locator('.katex-mathml').count() > 100);
    assert.equal(await page.locator('[data-bayes-interactive]').isVisible(), false);
    assert.ok(await page.locator('.proof').count() >= 4);
    await context.close();
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ results, noJavaScript: true }, null, 2) + '\n');
    console.log(JSON.stringify({ results, noJavaScript: true }));
    assert.ok(results.every(result => result.wideMath.length === 0), 'Fórmulas largas: consultar results.json');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
