const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function checkInteractive(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const lab = page.locator('#lab-hopfield');
    const value = key => lab.locator('[data-hopfield-' + key + '] annotation').textContent();
    const step = lab.getByRole('button', { name: 'Avançar um passo' });
    const preset = lab.getByLabel('Configuração da rede');
    assert.equal(await value('cyclic-energy'), 'E=-\\frac{2}{5}');
    await step.press('Enter');
    assert.equal(await value('cyclic-state'), 's=(+1,+1,-1,+1,-1)');
    assert.equal(await value('cyclic-energy'), 'E=-2');
    assert.match(await lab.locator('[data-hopfield-cyclic-info]').textContent(), /Memória recuperada/);

    for (const i of [2, 3]) await lab.getByRole('button', { name: new RegExp('Sinal ' + i + ' da pista') }).press('Space');
    assert.equal(await value('time'), '0');
    assert.equal(await lab.locator('button[aria-pressed="true"]').count(), 3);
    for (let i = 0; i < 5; i += 1) await step.press('Enter');
    assert.match(await lab.locator('[data-hopfield-cyclic-info]').textContent(), /Padrão invertido/);
    await lab.getByRole('button', { name: 'Voltar à pista' }).click();
    assert.equal(await value('time'), '0');
    assert.equal(await lab.locator('button[aria-pressed="true"]').count(), 3);

    await preset.selectOption('ciclo');
    await step.press('Enter');
    assert.equal(await value('cyclic-state'), 's=(-1,-1)');
    assert.equal(await value('parallel-state'), 's=(-1,+1)');
    assert.equal(await value('parallel-energy'), 'E=1');
    await step.press('Enter');
    assert.match(await lab.locator('[data-hopfield-parallel-info]').textContent(), /ciclo de período 2/);
    await preset.selectOption('vies');
    assert.equal(await value('parallel-energy'), 'E=\\frac{1}{2}');
    await step.press('Enter');
    assert.equal(await value('parallel-energy'), 'E=\\frac{3}{2}');
    assert.equal(await value('cyclic-energy'), 'E=-\\frac{1}{2}');
    assert.equal((await lab.locator('[data-hopfield-parallel]').getAttribute('points')).split(' ').length, 2);
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const overflow = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(overflow, []);
    if (width === 320) {
      const link = page.locator('a[href="ising.html#def:hamiltoniano-ising"]').first();
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="def:hamiltoniano-ising"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'hopfield.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await checkInteractive(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-hopfield .occupancy-caption').isVisible());
    assert.equal(await fallback.getByRole('button', { name: 'Avançar um passo' }).count(), 0);
    assert.ok(await fallback.locator('article table').isVisible());
    assert.ok(await fallback.locator('article .katex-mathml').count() > 0);
    console.log('Hopfield: recuperação, ciclo, viés, teclado, diagramação e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
