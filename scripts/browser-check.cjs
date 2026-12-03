const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'tmp/boltzmann-introducao/browser');
const url = pathToFileURL(path.join(root, 'dist/index.html')).href;
fs.mkdirSync(output, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const results = [];
  try {
    for (const width of [1440, 375]) {
      const context = await browser.newContext({ viewport: { width, height: 960 } });
      const errors = [];
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error' && /LaTeX|ParseError|KaTeX/.test(message.text())) errors.push(message.text());
      });
      await page.route('**/*', route => /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
      await page.goto(url);
      await page.locator('[data-interactive]').waitFor({ state: 'visible' });
      await page.screenshot({ path: path.join(output, `abertura-${width}.png`) });
      assert.equal(await page.locator('.katex-error').count(), 0);
      assert.equal(await page.locator('.math:not(:has(.katex))').count(), 0);
      assert.ok(await page.locator('.math .katex-mathml').count() > 30);

      const missingAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links
        .map(a => decodeURIComponent(a.hash.slice(1)))
        .filter(id => id && !document.getElementById(id)));
      assert.deepEqual(missingAnchors, []);
      const duplicateIds = await page.locator('[id]').evaluateAll(nodes => {
        const ids = nodes.map(node => node.id);
        return ids.filter((id, i) => ids.indexOf(id) !== i);
      });
      assert.deepEqual(duplicateIds, []);

      let states = 0;
      for (const N of [4, 8, 16, 32, 64]) {
        await page.locator('#particle-count').selectOption(String(N));
        for (const preparation of ['independent', 'together', 'even-parity']) {
          await page.locator(`input[value="${preparation}"]`).check();
          assert.equal(await page.locator('[data-probabilities] tr').count(), N + 1);
          assert.equal(await page.locator('[data-bars] rect').count(), N + 1);
          assert.match(await page.locator('[data-mean] annotation').textContent(), /\\dfrac\{1\}\{2\}/);
          const variance = await page.locator('[data-variance] annotation').textContent();
          const denominator = preparation === 'together' ? 4 : 4 * N;
          assert.equal(variance, `\\operatorname{Var}\\!\\left(\\dfrac{n}{N}\\right)=\\dfrac{1}{${denominator}}`);
          const band = await page.locator('[data-band-value] annotation').textContent();
          if (preparation === 'together') assert.equal(band, '=0');
          if (preparation === 'independent' && N === 4) assert.equal(band, '=\\dfrac{7}{8}');
          if (preparation === 'even-parity' && N === 4) {
            assert.equal(band, '=\\dfrac{3}{4}');
            assert.deepEqual(await page.locator('[data-probabilities] td annotation').allTextContents(), [
              '\\dfrac{1}{8}', '0', '\\dfrac{3}{4}', '0', '\\dfrac{1}{8}',
            ]);
          }
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
          assert.equal(overflow, false, `Rolagem horizontal em ${width}px, N=${N}, ${preparation}`);
          states += 1;
        }
      }
      const wideMath = await page.locator('.math.display').evaluateAll(nodes => nodes
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent));
      assert.deepEqual(wideMath, [], `Fórmulas largas em ${width}px`);

      await page.locator('input[value="independent"]').check();
      await page.locator('.occupancy-table summary').click();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await page.locator('.table-scroll').evaluate(node => node.scrollWidth > node.clientWidth + 1), false, 'Tabela com valores recortados');
      await page.locator('#lab-ocupacao').screenshot({ path: path.join(output, `bancada-64-${width}.png`) });
      await page.locator('.occupancy-table summary').click();
      await page.locator('#particle-count').selectOption('4');
      await page.locator('input[value="independent"]').check();
      await page.locator('input[value="independent"]').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('input[value="together"]').isChecked(), true);
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.getByRole('radio', { name: 'Número par à esquerda' }).isChecked(), true);
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('input[value="together"]').isChecked(), true);
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('input[value="independent"]').isChecked(), true);
      await page.screenshot({ path: path.join(output, `introducao-${width}.png`), fullPage: true });
      await page.locator('#lab-ocupacao').screenshot({ path: path.join(output, `bancada-${width}.png`) });
      assert.deepEqual(errors, []);
      results.push({ width, states, renderedMath: await page.locator('.katex').count(), errors });
      await context.close();
    }
    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 960 } });
    const page = await nojs.newPage();
    await page.route('**/*', route => /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
    await page.goto(url);
    assert.ok(await page.locator('.katex-mathml').count() > 30);
    assert.equal(await page.locator('[data-interactive]').isVisible(), false);
    assert.ok((await page.locator('article').textContent()).includes('Dezesseis possibilidades'));
    await nojs.close();
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ results, noJavaScript: true }, null, 2) + '\n');
    console.log(JSON.stringify({ results, noJavaScript: true }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
