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
    const lab = page.locator('#lab-memoria-densa');
    const potential = lab.getByRole('combobox', { name: 'Energia', exact: true });
    const site = lab.getByRole('slider', { name: 'Sítio observado' });
    const value = key => lab.locator('[data-dense-' + key + '] annotation').textContent();
    const bars = lab.locator('[data-dense-bar]');
    const distance = 'd_{\\mathrm H}(T_F(s),\\xi^1)=';
    assert.equal(await value('field'), '\\widetilde h_i\\simeq -0{,}2');
    assert.equal(await value('decision'), 'T_F(s)_i=-1');
    assert.equal(await value('distance'), distance + '1');
    assert.equal(await bars.nth(0).getAttribute('width'), '48');

    await potential.selectOption('quartic');
    assert.equal(await value('field'), '\\widetilde h_i\\simeq 0{,}4365');
    assert.equal(await value('decision'), 'T_F(s)_i=+1');
    assert.equal(await value('distance'), distance + '0');
    await site.press('ArrowRight');
    assert.equal(await site.inputValue(), '2');
    assert.equal(await value('site'), 'i=2');
    assert.equal(await bars.nth(0).getAttribute('width'), await bars.nth(1).getAttribute('width'));
    await potential.selectOption('exponential');
    await site.press('Home');
    assert.equal(await value('decision'), 'T_F(s)_i=+1');
    assert.equal(await value('distance'), distance + '0');
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);

    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);

    if (width === 320) {
      const link = page.locator('a[href="hopfield.html#eq:campo-hopfield"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="eq:campo-hopfield"]').waitFor({ state: 'attached' });
      await popup.close();
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'Máquinas de Boltzmann restritas', exact: true }).click();
      await page.locator('[id="sec:maquinas-boltzmann-restritas"]').waitFor();
      await navigation.getByRole('link', { name: 'Memórias associativas densas', exact: true }).click();
      await page.locator('[id="sec:memorias-associativas-densas"]').waitFor();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'memorias-associativas-densas.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-memoria-densa .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('.chapter table').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    console.log('Memória densa: diferenças de energia, barras, teclado, navegação e tabela estática conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
