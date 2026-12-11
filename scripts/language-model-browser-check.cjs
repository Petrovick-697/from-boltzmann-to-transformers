const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { eos, frame } = require('../assets/language-model.cjs');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);

    const bench = page.locator('#lab-modelos-de-linguagem');
    const temperature = bench.getByRole('slider', { name: 'Temperatura' });
    const quantile = bench.getByRole('slider', { name: 'Valor de u' });
    const method = bench.getByRole('combobox', { name: 'Regra de amostragem' });
    const generate = bench.getByRole('button', { name: 'Gerar token' });
    const reset = bench.getByRole('button', { name: 'Reiniciar' });
    const chart = bench.getByRole('img', { name: 'Probabilidades do próximo token' });
    const prefixFormula = bench.locator('[data-language-prefix] annotation');
    const formula = () => prefixFormula.textContent();

    async function checkDistribution(prefix, scale, rule, draw) {
      const expected = frame(prefix, scale, rule, draw);
      for (const name of ['tempered', 'sampling']) {
        const bars = await bench.locator('[data-language-bar="' + name + '"]').evaluateAll(
          nodes => nodes.map(node => Number(node.getAttribute('height')) / 150)
        );
        assert.equal(bars.length, 4);
        for (const [index, bar] of bars.entries()) assert.ok(Math.abs(bar - expected[name][index]) < 1e-12);
      }
      assert.match(await chart.getAttribute('aria-describedby'), /^language-probability-description$/);
      assert.match(await bench.locator('#language-probability-description').textContent(), /Lei de amostragem/);
    }

    assert.equal(await formula(), '\\varnothing');
    assert.equal(await temperature.inputValue(), '1');
    assert.equal(Number(await quantile.inputValue()), 0.70);
    await temperature.focus();
    await page.keyboard.press('Tab');
    assert.ok(await quantile.evaluate(element => element === document.activeElement));
    await page.keyboard.press('Tab');
    assert.ok(await method.evaluate(element => element === document.activeElement));

    for (const [rule, second] of [['full', 2], ['top-p', 1], ['top-k', 1]]) {
      const token = second === 2 ? 'C' : 'B';
      await method.selectOption(rule);
      await checkDistribution([], 1, rule, 0.70);
      await generate.click();
      assert.equal(await formula(), '\\mathrm{B}');
      assert.equal(Number(await quantile.inputValue()), 0.90);
      await checkDistribution([1], 1, rule, 0.90);
      await generate.click();
      assert.equal(await formula(), '\\mathrm{B}\\,\\mathrm{' + token + '}');
      await checkDistribution([1, second], 1, rule, 0);
      assert.equal(frame([1, second], 1, rule, 0).next, eos);
      await generate.click();
      assert.equal(await formula(), '\\mathrm{B}\\,\\mathrm{' + token + '}\\,\\mathrm{EOS}');
      assert.equal(await bench.getByRole('status').textContent(), 'Fim da sequência.');
      assert.ok(await generate.isDisabled());
      assert.ok(await quantile.isDisabled());
      assert.equal(await chart.count(), 0);
      await reset.click();
      assert.equal(await formula(), '\\varnothing');
      assert.ok(await generate.isEnabled());
      assert.ok(await quantile.isEnabled());
    }

    await method.selectOption('top-p');
    await temperature.press('Home');
    assert.equal(await temperature.inputValue(), '0.25');
    await quantile.press('End');
    assert.equal(await quantile.inputValue(), '0.99');
    await checkDistribution([], 0.25, 'top-p', 0.99);
    await generate.click();
    assert.equal(await formula(), '\\mathrm{A}');
    await temperature.press('ArrowRight');
    assert.equal(await temperature.inputValue(), '0.5');
    assert.equal(await formula(), '\\varnothing');
    await checkDistribution([], 0.5, 'top-p', 0.70);
    await generate.click();
    await method.selectOption('full');
    assert.equal(await formula(), '\\varnothing');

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
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'A arquitetura Transformer' }).click();
      await page.locator('[id="sec:arquitetura-transformer"]').waitFor();
      const reference = page.locator('a[href="modelos-de-linguagem.html#sec:verossimilhanca-linguagem"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), reference.click()]);
      await popup.locator('[id="sec:verossimilhanca-linguagem"]').waitFor({ state: 'attached' });
      await popup.close();
      await navigation.getByRole('link', { name: 'Aprendizagem de modelos de linguagem' }).click();
      await page.locator('[id="sec:modelos-de-linguagem"]').waitFor();
    }
  } finally {
    await page.close();
  }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'modelos-de-linguagem.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 561, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-modelos-de-linguagem .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('[id="tab:percursos-linguagem"] + .math.display').isVisible());
    assert.equal(await fallback.getByRole('button', { name: 'Gerar token' }).count(), 0);
    await fallback.close();
    console.log('Modelos de linguagem: geração, temperatura, top-k, top-p, teclado, navegação e tabela estática conferidos.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
