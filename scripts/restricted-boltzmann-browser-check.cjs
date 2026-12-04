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
    const lab = page.locator('#lab-divergencia-contrastiva');
    const value = key => lab.locator('[data-rbm-' + key + '] annotation').textContent();
    const steps = lab.getByRole('slider', { name: 'Passos da cadeia' });
    const coupling = lab.getByRole('slider', { name: 'Acoplamento' });
    const data = lab.getByRole('combobox', { name: /Frequência inicial/ });
    const curve = lab.locator('[data-rbm-curve]');
    const marker = lab.locator('[data-rbm-point]');

    assert.equal(await value('same'), '\\Pr(V^{(1)}=V^{(0)})\\simeq 0{,}905');
    assert.equal(await value('frequency'), 'q_k(+1)\\simeq 0{,}7025');
    assert.equal(await value('exact'), '\\partial_b\\ell=0{,}5');
    assert.equal(await value('contrastive'), '(g_k)_b\\simeq 0{,}095');
    await steps.press('ArrowRight');
    assert.equal(await steps.inputValue(), '2');
    assert.equal(await value('steps'), 'k=2');
    await steps.fill('5');
    assert.equal(await value('frequency'), 'q_k(+1)\\simeq 0{,}5872');
    assert.equal(await value('contrastive'), '(g_k)_b\\simeq 0{,}3257');
    const previousCurve = await curve.getAttribute('d');
    await coupling.press('Home');
    assert.notEqual(await curve.getAttribute('d'), previousCurve);
    assert.equal(await coupling.getAttribute('aria-valuetext'), '0');
    assert.equal(Number(await marker.getAttribute('cy')), 97);
    assert.equal(await value('contrastive'), '(g_k)_b\\simeq 0{,}5');
    await data.selectOption('0.5');
    assert.equal(await value('contrastive'), '(g_k)_b=0');
    assert.equal(await lab.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
    const wide = await page.locator('.chapter .math.display .katex-display').evaluateAll(
      nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.querySelector('annotation')?.textContent)
    );
    assert.deepEqual(wide, []);

    if (width === 320) {
      const reference = page.locator('a[href="maquinas-boltzmann.html#prop:gradiente-maquina-boltzmann"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), reference.click()]);
      await popup.locator('[id="prop:gradiente-maquina-boltzmann"]').waitFor({ state: 'attached' });
      await popup.close();
      await page.getByRole('navigation', { name: 'Percurso' })
        .getByRole('link', { name: 'Máquinas de Boltzmann', exact: true }).click();
      await page.locator('[id="sec:maquinas-boltzmann"]').waitFor();
      await page.getByRole('navigation', { name: 'Percurso' })
        .getByRole('link', { name: 'Máquinas de Boltzmann restritas' }).click();
      await page.locator('[id="sec:maquinas-boltzmann-restritas"]').waitFor();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'maquinas-boltzmann-restritas.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-divergencia-contrastiva .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('.chapter table').isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    console.log('Boltzmann restrita: atualização média, curva, teclado, navegação e tabela estática conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
