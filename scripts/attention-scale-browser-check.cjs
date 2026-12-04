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
    const lab = page.locator('#lab-escala-atencao');
    const slider = lab.getByRole('slider', { name: 'Dimensão das chaves', exact: true });
    const value = key => lab.locator('[data-scale-' + key + '] annotation').textContent();
    const bar = key => lab.locator('[data-scale-bar-' + key + ']');

    assert.equal(await value('dimension'), 'd_k=64');
    assert.equal(await value('prob-unscaled'), 'p\\simeq 65{,}8701\\,\\%');
    assert.equal(await value('prob-scaled'), 'p\\simeq 0{,}0996\\,\\%');
    assert.equal(await value('var-unscaled'), '\\operatorname{Var}(D)=128');
    assert.equal(await value('var-scaled'), '\\operatorname{Var}(D/\\sqrt{d_k})=2');
    assert.ok(Number(await bar('unscaled').getAttribute('width')) >
      Number(await bar('scaled').getAttribute('width')));
    await slider.press('Home');
    assert.equal(await value('dimension'), 'd_k=1');
    assert.equal(await value('prob-unscaled'), 'p=0');
    assert.equal(await value('prob-scaled'), 'p=0');
    await slider.press('ArrowRight');
    assert.equal(await value('dimension'), 'd_k=2');
    await slider.fill('4');
    assert.equal(await value('prob-unscaled'), 'p\\simeq 7{,}0313\\,\\%');
    assert.equal(await value('prob-scaled'), 'p=0');
    await slider.press('End');
    assert.equal(await value('dimension'), 'd_k=128');
    assert.equal(await value('var-unscaled'), '\\operatorname{Var}(D)=256');
    assert.equal(await value('var-scaled'), '\\operatorname{Var}(D/\\sqrt{d_k})=2');

    const audit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
        .filter(node => node.scrollWidth > node.clientWidth + 1)
        .map(node => node.querySelector('annotation')?.textContent),
    }));
    assert.deepEqual(audit, { overflow: false, wideMath: [] });
    assert.deepEqual(errors, []);

    if (width === 320) {
      const link = page.locator('a[href="memoria-atencao.html#eq:leitura-atencao"]');
      const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await popup.locator('[id="eq:leitura-atencao"]').waitFor({ state: 'attached' });
      await popup.close();
      const navigation = page.getByRole('navigation', { name: 'Percurso' });
      await navigation.getByRole('link', { name: 'A equivalência entre memória associativa e atenção', exact: true }).click();
      await page.locator('[id="sec:memoria-atencao"]').waitFor();
      await navigation.getByRole('link', { name: 'O mecanismo de atenção', exact: true }).click();
      await page.locator('[id="sec:mecanismo-atencao"]').waitFor();
    }
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(dist, 'mecanismo-atencao.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 768, 1440]) await check(browser, url, width);
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 950 } });
    await fallback.goto(url);
    assert.ok(await fallback.locator('#lab-escala-atencao .occupancy-caption').isVisible());
    assert.ok(await fallback.locator('.chapter table').last().isVisible());
    assert.equal(await fallback.getByRole('slider').count(), 0);
    assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    console.log('Escala da atenção: contagem, teclado, navegação e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
