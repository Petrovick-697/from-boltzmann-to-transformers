const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const lab = page.locator('#lab-sinal-ruido-hopfield');
    const value = key => lab.locator('[data-stat-' + key + '] annotation').textContent();
    const neurons = lab.getByRole('slider', { name: 'Número de neurônios' });
    const memories = lab.getByRole('slider', { name: 'Padrões armazenados' });
    const flips = lab.getByRole('slider', { name: 'Sinais corrompidos na pista' });
    const marker = lab.locator('[data-stat-point]');
    assert.equal(await value('error'), 'p_{\\mathrm{erro}}\\approx 10{,}51\\,\\%');
    assert.equal(Number(await marker.getAttribute('cx')), 54 + 568 * (2 / 9));
    await flips.press('Home');
    assert.equal(await value('error'), 'p_{\\mathrm{erro}}\\approx 1{,}06\\,\\%');
    await memories.press('Home');
    assert.equal(await value('error'), 'p_{\\mathrm{erro}}=0');
    assert.equal(await value('deviation'), '\\sigma_\\eta=0');
    await neurons.press('End');
    await flips.press('End');
    assert.equal(await flips.inputValue(), '100');
    assert.equal(await value('error'), 'p_{\\mathrm{erro}}\\approx 50{,}00\\,\\%');
    assert.equal(await value('overlap'), 'm_\\nu=0');
    assert.equal(Number(await marker.getAttribute('cy')), 34);
    await neurons.press('Home');
    assert.equal(await flips.inputValue(), '4');
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);
    if (width === 320) {
      const previousResult = page.locator('a[href="hopfield.html#eq:atualizacao-hopfield"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), previousResult.click()]);
      await popup.locator('[id="eq:atualizacao-hopfield"]').waitFor({ state: 'attached' });
      await popup.close();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'hopfield-estatistica.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-sinal-ruido-hopfield .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('article table').first().isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    console.log('Hopfield estatístico: distribuição discreta, empates, tabela, teclado e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
