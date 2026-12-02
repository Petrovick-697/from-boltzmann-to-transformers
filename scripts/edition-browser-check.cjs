const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function main() {
  const { documents } = await import('./documents.mjs');
  const root = path.resolve(__dirname, '..');
  const dist = path.resolve(root, process.env.EDITION_PUBLIC_DIR || 'dist');
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 960 } });
    await page.route(/^https?:/, route => route.abort());
    const problems = [];
    for (const unit of documents) {
      await page.goto(pathToFileURL(path.join(dist, unit.html)).href);
      await page.evaluate(() => document.fonts.ready);
      const audit = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        wideMath: [...document.querySelectorAll('.chapter .math.display .katex-display')]
          .filter(node => node.scrollWidth > node.clientWidth + 1)
          .map(node => ({
            width: node.scrollWidth,
            available: node.clientWidth,
            latex: node.querySelector('annotation')?.textContent,
          })),
      }));
      if (audit.overflow || audit.wideMath.length) problems.push({ page: unit.html, ...audit });
    }
    assert.deepEqual(problems, [], 'Rolagem horizontal ou equações largas a 320 px.');
    console.log('Edição completa a 320 px: ' + documents.length + ' páginas sem rolagem horizontal.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
