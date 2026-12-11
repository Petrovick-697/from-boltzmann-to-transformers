const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { frame } = require('../assets/transformer-architecture.cjs');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);

    const bench = page.locator('#lab-arquitetura-transformer');
    const position = bench.getByRole('combobox', { name: 'Posição de leitura' });
    const order = bench.getByRole('combobox', { name: 'Ordem da normalização' });
    const description = bench.locator('#transformer-probability-description');
    const formula = name => bench.locator('[data-transformer-' + name + '] annotation').textContent();
    const bars = series => bench.locator('[data-transformer-bar="' + series + '"]').evaluateAll(
      elements => elements.map(element => Number(element.getAttribute('height')) / 150)
    );
    assert.equal(await position.inputValue(), '3');
    assert.equal(await order.inputValue(), 'pre');
    await position.focus();
    await page.keyboard.press('Tab');
    assert.ok(await order.evaluate(element => element === document.activeElement));

    for (const selectedOrder of ['pre', 'post']) {
      await order.selectOption(selectedOrder);
      for (const selectedPosition of [1, 2, 3]) {
        await position.selectOption(String(selectedPosition));
        const state = frame(selectedPosition, selectedOrder);
        const first = await bars('first');
        const second = await bars('second');
        assert.ok((await description.textContent()).startsWith('Posição ' + selectedPosition + '.'));
        assert.equal(first.length, 4);
        assert.equal(second.length, 4);
        assert.equal(await bench.locator('dd').evaluateAll(readings =>
          readings.some(reading => reading.scrollWidth > reading.clientWidth + 1)), false);
        for (const [index, probability] of first.entries()) {
          assert.ok(Math.abs(probability - state.first.probabilities[index]) < 1e-12);
          assert.ok(Math.abs(second[index] - state.second.probabilities[index]) < 1e-12);
        }
        if (selectedPosition < 3) {
          assert.deepEqual(first, second);
          assert.equal(await formula('distance'), '\\operatorname{TV}=0');
        } else {
          assert.notDeepEqual(first, second);
          const reading = selectedOrder === 'pre' ? '0{,}45996' : '0{,}4774';
          assert.equal(await formula('distance'), '\\operatorname{TV}\\approx ' + reading);
        }
      }
    }
    await position.selectOption('1');
    await order.selectOption('pre');
    assert.equal(await formula('logits'), 'z_1\\approx \\bigl(3,\\,6,\\,-3,\\,-6\\bigr)');

    const audit = await page.evaluate(() => ({
      pageOverflow: document.documentElement.scrollWidth > innerWidth,
      wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent),
    }));
    assert.deepEqual(audit, { pageOverflow: false, wideMath: [] });
    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    assert.deepEqual(errors, []);

    if (width === 320) {
      const link = page.locator('a[href="simetrias-posicoes.html#eq:softmax-mascarada-posicoes"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="eq:softmax-mascarada-posicoes"]').waitFor({ state: 'attached' });
      await popup.close();
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'Simetrias, posições e estrutura sequencial' }).click();
      await page.locator('[id="sec:simetrias-posicoes"]').waitFor();
      await navigation.getByRole('link', { name: 'A arquitetura Transformer' }).click();
      await page.locator('[id="sec:arquitetura-transformer"]').waitFor();
    }
  } finally {
    await page.close();
  }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'arquitetura-transformer.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 561, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-arquitetura-transformer .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.locator('[id="tab:distancias-transformer"] + .math.display').isVisible(), true);
    assert.equal(await fallback.getByRole('combobox', { name: 'Posição de leitura' }).count(), 0);
    await fallback.close();
    console.log('Transformer: fluxo causal, pre-norm e post-norm, teclado, navegação e tabela estática conferidos.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
