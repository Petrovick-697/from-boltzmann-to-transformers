const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function check(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    await page.addInitScript(() => { Math.random = () => 0.1; });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const lab = page.locator('#lab-maquina-boltzmann');
    const value = key => lab.locator('[data-bm-' + key + '] annotation').textContent();
    const curve = lab.locator('[data-bm-curve]');
    const slider = lab.getByRole('slider', { name: 'Acoplamento' });
    const data = lab.getByRole('combobox', { name: 'Concordância nos dados' });

    assert.equal(await value('alignment'), 'A\\simeq 0{,}625');
    assert.equal(await value('gradient'), "\\ell'(u)\\simeq 0{,}2");
    await lab.getByRole('button', { name: 'Estimar a fase livre por sorteio' }).press('Enter');
    assert.equal(await value('estimated-negative'), '\\widehat M_-\\simeq 2');
    assert.equal(await value('estimated-gradient'), '\\widehat g\\simeq -0{,}8');
    assert.ok(await lab.locator('[data-bm-estimates]').isVisible());
    await slider.press('ArrowLeft');
    assert.equal(await slider.getAttribute('aria-valuetext'), '0,45');
    assert.equal(await lab.locator('[data-bm-estimates]').isVisible(), false);

    await slider.fill('0');
    assert.equal(await value('alignment'), 'A\\simeq 0{,}5');
    assert.equal(await value('gradient'), "\\ell'(u)=0");
    const atOrigin = lab.locator('[data-bm-point]');
    const referenceLine = lab.locator('[data-bm-reference]');
    assert.equal(await atOrigin.getAttribute('cy'), await referenceLine.getAttribute('y1'));
    const previousCurve = await curve.getAttribute('d');
    await data.selectOption('0.5');
    assert.notEqual(await curve.getAttribute('d'), previousCurve);
    assert.equal(await atOrigin.getAttribute('cy'), await referenceLine.getAttribute('y1'));
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);

    if (width === 320) {
      const reference = page.locator('a[href="particao.html#sec:hessiana-covariancia"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), reference.click()]);
      await popup.locator('[id="sec:hessiana-covariancia"]').waitFor({ state: 'attached' });
      await popup.close();
      const previous = page.getByRole('navigation', { name: 'Percurso' })
        .getByRole('link', { name: 'A mecânica estatística das redes de Hopfield', exact: true });
      await previous.click();
      await page.locator('[id="sec:hopfield-estatistica"]').waitFor();
      await page.getByRole('navigation', { name: 'Percurso' })
        .getByRole('link', { name: 'Máquinas de Boltzmann' }).click();
      await page.locator('[id="sec:maquinas-boltzmann"]').waitFor();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'maquinas-boltzmann.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-maquina-boltzmann .occupancy-caption').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    console.log('Máquinas de Boltzmann: valores exatos, sorteio, teclado, versão estática e referências conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
