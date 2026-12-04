const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function check(browser, url, width, root) {
  const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
  try {
    await page.route(/^https?:/, route => route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const lab = page.locator('#lab-memoria-atencao');
    const value = key => lab.locator('[data-attention-' + key + '] annotation').textContent();
    const steps = lab.getByRole('slider', { name: 'Número de passos' });
    assert.equal(await value('first'), 'A_\\beta(q_0)\\simeq 0{,}4621');
    assert.equal(await value('weight'), '\\alpha_+(q_0)\\simeq 0{,}7311');
    const tiedWeight = await value('weight');
    const curve = lab.locator('[data-attention-curve]');
    const tiedCurve = await curve.getAttribute('d');
    await lab.getByRole('button', { name: 'Valores trocados', exact: true }).click();
    assert.equal(await value('weight'), tiedWeight);
    assert.equal(await value('first'), 'A_\\beta(q_0)\\simeq -0{,}4621');
    assert.notEqual(await curve.getAttribute('d'), tiedCurve);
    await steps.press('End');
    assert.equal(await value('state'), 'q_t\\simeq 0{,}9575');
    await steps.press('ArrowLeft');
    assert.equal(await value('state'), 'q_t\\simeq -0{,}9575');
    await lab.getByRole('button', { name: 'Saída constante', exact: true }).click();
    assert.equal(await value('first'), 'A_\\beta(q_0)\\simeq 2');
    assert.equal(await value('change'), 'E_K(q_t)-E_K(q_0)\\simeq 0{,}3464');
    await steps.press('Home');
    assert.equal(await value('state'), 'q_t\\simeq 0');
    assert.equal(await value('change'), 'E_K(q_t)-E_K(q_0)\\simeq 0');
    for (const name of ['Consulta inicial', 'Escala das chaves', 'Temperatura inversa', 'Contraste dos valores', 'Centro dos valores']) {
      const slider = lab.getByRole('slider', { name, exact: true });
      await slider.press('Home');
      await slider.press('End');
    }
    await lab.getByRole('button', { name: 'Hopfield', exact: true }).click();
    assert.equal(await value('first'), 'A_\\beta(q_0)\\simeq 0{,}4621');
    const audit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent),
    }));
    assert.deepEqual(audit, { overflow: false, wideMath: [] });
    assert.deepEqual(errors, []);
    if (width === 320) {
      const link = page.locator('a[href="hopfield-continuo.html#eq:mapa-hopfield-continuo"]').first();
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="eq:mapa-hopfield-continuo"]').waitFor({ state: 'attached' });
      await popup.close();
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'Redes de Hopfield contínuas modernas', exact: true }).click();
      await page.locator('[id="sec:hopfield-continuo"]').waitFor();
      await navigation.getByRole('link', { name: 'A equivalência entre memória associativa e atenção', exact: true }).click();
      await page.locator('[id="sec:memoria-atencao"]').waitFor();
    }
    if (process.env.EDITION_SCREENSHOTS) {
      fs.mkdirSync(path.join(root, 'tmp/screenshots'), { recursive: true });
      await lab.screenshot({ path: path.join(root, 'tmp/screenshots/atencao-' + width + '.png') });
    }
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'memoria-atencao.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width, root);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-memoria-atencao .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('.chapter table').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    console.log('Memória e atenção: pesos, valores, ciclos, energia, teclado, navegação e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
