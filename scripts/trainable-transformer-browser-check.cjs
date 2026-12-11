const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const model = require('../assets/trainable-transformer.cjs');
const archived = require('../docs/experimentos/capitulo-29/semente-41.json');

async function check(browser, url, width, final) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const bench = page.locator('#lab-transformer-treinavel');
    const seed = bench.getByRole('combobox', { name: 'Semente de inicialização' });
    const checkpoint = bench.getByRole('combobox', { name: 'Passo do treino' });
    const prefix = bench.getByRole('combobox', { name: 'Prefixo de validação' });
    const head = bench.getByRole('combobox', { name: 'Cabeça' });
    const mask = bench.getByRole('combobox', { name: 'Máscara de inspeção' });
    const readFormula = name => bench.locator('[data-trainable-' + name + '] annotation').textContent();
    const waitForStep = (step, initialization) => page.waitForFunction(
      ([s, k]) => document.querySelector('[data-trainable-progress]').textContent === 'Passo ' + s + ' · semente ' + k,
      [step, initialization],
    );

    async function checkAttention(theta, selectedHead, diagonal) {
      const state = model.inspect(theta, model.encode(await prefix.inputValue()), diagonal);
      const expected = state.weights[selectedHead].flat();
      const actual = await bench.locator('[data-weight]').evaluateAll(
        nodes => nodes.map(node => Number(node.dataset.weight))
      );
      assert.equal(actual.length, expected.length);
      for (const [index, value] of actual.entries()) assert.ok(Math.abs(value - expected[index]) < 1e-12);
    }

    await waitForStep(0, 19);
    assert.equal(await readFormula('train'), '1{,}73638');
    await checkAttention(model.initialize(19), 1, false);
    await seed.focus();
    await page.keyboard.press('Tab');
    assert.ok(await checkpoint.evaluate(node => node === document.activeElement));
    await seed.selectOption('41');
    await checkpoint.selectOption('240');
    await waitForStep(240, 41);
    assert.equal(await readFormula('train'), '0{,}48119');
    assert.equal(await readFormula('validation'), '1{,}21762');
    assert.equal(await readFormula('correct'), '11/12');
    assert.equal(await readFormula('token'), '\\mathrm{0}');
    await checkAttention(final, 1, false);
    const line = await bench.locator('[data-trainable-line="train"]').getAttribute('points');
    assert.equal(line.split(' ').length, model.config.checkpoints.length);
    const [x, y] = line.split(' ').at(-1).split(',').map(Number);
    assert.equal(x, 391);
    assert.ok(Math.abs(y - (168 - 48 * model.evaluate(final, 'train').loss)) < 1e-11);

    await prefix.selectOption('BOS 1 0 A B');
    assert.equal(await readFormula('token'), '\\mathrm{1}');
    assert.equal(await readFormula('one'), '0{,}69128');
    await head.selectOption('0');
    await checkAttention(final, 0, false);
    await mask.selectOption('diagonal');
    await checkAttention(final, 0, true);
    assert.equal(await readFormula('token'), '\\mathrm{EOS}');
    const diagonal = await readFormula('one');
    await prefix.selectOption('BOS 0 0 A B');
    assert.equal(await readFormula('one'), diagonal);
    assert.equal(await readFormula('train'), '0{,}48119');
    const audit = await page.evaluate(() => ({
      pageOverflow: document.documentElement.scrollWidth > innerWidth,
      wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent),
    }));
    assert.deepEqual(audit, { pageOverflow: false, wideMath: [] });
    assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);

    await checkpoint.selectOption('0');
    await waitForStep(0, 41);
    assert.equal(await readFormula('train'), '2{,}92854');
    await checkpoint.selectOption('240');
    await waitForStep(240, 41);
    assert.equal(await readFormula('train'), '0{,}48119');
    if (width === 320) {
      await page.evaluate(() => {
        const initialSeed = document.getElementById('trainable-seed');
        for (const value of ['29', '19']) {
          initialSeed.value = value;
          initialSeed.dispatchEvent(new Event('change'));
        }
      });
      await waitForStep(240, 19);
      assert.equal(await readFormula('train'), '0{,}54151');
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'Aprendizagem de modelos de linguagem' }).click();
      await page.locator('[id="sec:modelos-de-linguagem"]').waitFor();
      const reference = page.locator('a[href="transformer-treinavel.html#sec:treino-transformer-treinavel"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), reference.click()]);
      await popup.locator('[id="sec:treino-transformer-treinavel"]').waitFor({ state: 'attached' });
      await popup.close();
      await navigation.getByRole('link', { name: 'Construindo um Transformer do zero' }).click();
      await page.locator('[id="sec:transformer-treinavel"]').waitFor();
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'transformer-treinavel.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    const final = archived.checkpoints.at(-1).parameters;
    for (const width of [320, 561, 768, 1440]) await check(browser, url, width, final);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-transformer-treinavel .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('[id="tab:treino-transformer-treinavel"] + .math.display').isVisible());
    assert.ok(await fallback.locator('[id="tab:atencao-transformer-treinavel"] + .math.display').isVisible());
    assert.equal(await fallback.getByRole('combobox', { name: 'Semente de inicialização' }).count(), 0);
    await fallback.close();
    console.log('Transformer treinável: passos, sementes, pesos das cabeças, ablação, teclado e navegação conferidos.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
