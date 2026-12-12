const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const model = require('../assets/neural-tangent.cjs');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const bench = page.locator('#lab-linearizacao-redes');
    const network = bench.getByRole('combobox', { name: 'Largura da rede' });
    const seed = bench.getByRole('combobox', { name: 'Semente de inicialização' });
    const step = bench.getByRole('slider', { name: 'Passo do treino' });
    const formula = name => bench.locator('[data-ntk-' + name + '] annotation').textContent();
    const point = field => bench.locator('[data-ntk-point="' + field + '"]').evaluate(node =>
      [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]
    );

    async function checkPlot(neurons, initialization, k) {
      const reference = model.trajectory(neurons, initialization);
      const frame = reference.frames[k];
      for (const field of ['loss', 'linearLoss']) {
        const [x, y] = await point(field);
        assert.ok(Math.abs(x - (50 + 341 * k / model.settings.steps)) < 1e-12);
        assert.ok(Math.abs(y - (168 - 144 * frame[field] / reference.frames[0].loss)) < 1e-9);
        const line = bench.locator('[data-ntk-line="' + field + '"]');
        assert.equal((await line.getAttribute('points')).split(' ').length, k + 1);
      }
    }

    assert.equal(await network.inputValue(), '32');
    assert.equal(await seed.inputValue(), '30');
    assert.equal(await step.inputValue(), '80');
    assert.equal(await formula('initial'), 'd_{\\mathrm{ini}}\\approx 0{,}13422');
    assert.equal(await formula('drift'), 'd_{80}\\approx 0{,}12138');
    assert.equal(await formula('gap'), 'e_{80}\\approx 0{,}06429');
    await checkPlot(32, 30, 80);

    await network.focus();
    await page.keyboard.press('Tab');
    assert.ok(await seed.evaluate(element => element === document.activeElement));
    await page.keyboard.press('Tab');
    assert.ok(await step.evaluate(element => element === document.activeElement));
    await page.keyboard.press('Home');
    assert.equal(await step.inputValue(), '0');
    assert.equal(await formula('drift'), 'd_{0}=0');
    assert.equal(await formula('gap'), 'e_{0}=0');
    await checkPlot(32, 30, 0);

    await network.selectOption('512');
    await seed.selectOption('67');
    await step.press('End');
    assert.equal(await step.inputValue(), '160');
    assert.equal(await formula('gap'), 'e_{160}\\approx 0{,}00022');
    await checkPlot(512, 67, 160);
    await step.press('ArrowLeft');
    await checkPlot(512, 67, 159);

    if (width === 320) {
      await seed.selectOption('7');
      await network.selectOption('8');
      await checkPlot(8, 7, 159);
      await network.selectOption('128');
      await checkPlot(128, 7, 159);
    }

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
      await navigation.getByRole('link', { name: 'Construindo um Transformer do zero' }).click();
      await page.locator('[id="sec:transformer-treinavel"]').waitFor();
      const ref = page.locator('a[href="fisica-estatistica-redes.html#sec:linearizacao-redes"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), ref.click()]);
      await popup.locator('[id="sec:linearizacao-redes"]').waitFor({ state: 'attached' });
      await popup.close();
      await navigation.getByRole('link', { name: 'A física estatística das redes neurais contemporâneas' }).click();
      await page.locator('[id="sec:fisica-estatistica-redes"]').waitFor();
    }
  } finally {
    await page.close();
  }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'fisica-estatistica-redes.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 561, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-linearizacao-redes .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('[id="tab:linearizacao-redes"] + .math.display').isVisible());
    assert.ok(await fallback.locator('[id="tab:intervencao-redes"] + .math.display').isVisible());
    assert.equal(await fallback.getByRole('slider', { name: 'Passo do treino' }).count(), 0);
    await fallback.close();
    console.log('Física estatística das redes: trajetórias, kernel, teclado, navegação e tabelas estáticas conferidos.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
