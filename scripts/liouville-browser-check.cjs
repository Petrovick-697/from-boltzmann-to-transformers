const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function main() {
  const root = path.resolve(__dirname, '..');
  const publicDir = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const url = pathToFileURL(path.join(publicDir, 'liouville.html')).href;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    for (const width of [320, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 940 }, reducedMotion: 'reduce' });
      try {
        await context.route(/^https?:/, route => route.abort());
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const bench = page.locator('#lab-liouville');
        const slider = bench.getByRole('slider', { name: 'Fração da volta' });
        const material = bench.locator('[data-liouville-sector]');
        const reading = key => bench.locator('[data-liouville-' + key + '] annotation').textContent();
        assert.equal(await bench.locator('[data-liouville-interactive]').isVisible(), true);
        assert.equal(await reading('weights'), '(p_0,p_1,p_2,p_3)=(1,0,0,0)');
        assert.ok((await reading('measured')).endsWith('-\\ln 4'));
        assert.ok((await reading('fine')).endsWith('-\\ln 4'));
        await bench.getByRole('button', { name: 'Um oitavo de volta' }).click();
        assert.equal(await slider.inputValue(), '2');
        assert.equal(await material.getAttribute('transform'), 'rotate(45)');
        assert.equal(await reading('weights'), '(p_0,p_1,p_2,p_3)=(\\frac12,\\frac12,0,0)');
        assert.ok((await reading('measured')).endsWith('-\\ln 2'));
        await slider.press('ArrowRight');
        assert.equal(await slider.inputValue(), '3');
        assert.equal(await reading('weights'), '(p_0,p_1,p_2,p_3)=(\\frac{1}{4},\\frac{3}{4},0,0)');
        await slider.press('End');
        assert.equal(await slider.inputValue(), '16');
        assert.equal(await material.getAttribute('transform'), 'rotate(360)');
        assert.equal(await reading('weights'), '(p_0,p_1,p_2,p_3)=(1,0,0,0)');
        assert.ok((await reading('measured')).endsWith('-\\ln 4'));
        await slider.press('Home');
        assert.equal(await slider.inputValue(), '0');
        assert.ok((await reading('fine')).endsWith('-\\ln 4'));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.equal(await bench.evaluate(node => node.scrollWidth > node.clientWidth + 1), false);
        assert.deepEqual(errors, []);
        if (width === 320) {
          const target = page.locator('a[href="flutuacoes.html#def:esperanca-condicional"]');
          const [popup] = await Promise.all([page.waitForEvent('popup'), target.click()]);
          await popup.locator('[id="def:esperanca-condicional"]').waitFor({ state: 'attached' });
          await popup.close();
        }
      } finally { await context.close(); }
    }
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('#lab-liouville .occupancy-caption').isVisible(), true);
    assert.equal(await fallback.getByRole('slider', { name: 'Fração da volta' }).count(), 0);
    assert.equal(await fallback.locator('article .katex-mathml').count() > 0, true);
    console.log('Liouville: bancada, teclado, destino entre capítulos e leitura sem JavaScript conferidos.');
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });