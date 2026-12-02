const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

test('publicação: páginas, notas, PDFs e recursos funcionam no subcaminho do GitHub Pages', async () => {
  const { verify, publicRoot } = await import('../scripts/build.mjs');
  const { documents } = await import('../scripts/documents.mjs');
  const { outputs } = verify();
  const host = 'https://preview.invalid';
  const prefix = '/from-boltzmann-to-transformers/';
  for (const unit of documents) {
    const html = fs.readFileSync(path.join(publicRoot, unit.html), 'utf8');
    assert.ok(html.includes('aria-label="Capítulos da edição"'));
    assert.ok(html.includes(`href="${unit.html}" aria-current="page"`));
    for (const entry of documents) assert.ok(html.includes(`href="${entry.html}"`));
    if (unit.id === 'introducao') {
      assert.ok(html.includes('Sobre esta edição.'));
      assert.ok(html.includes('https://vxplain.io/'));
    }
    for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(value, host + prefix + unit.html);
      if (url.origin !== host) {
        assert.ok(url.protocol === 'https:' || url.protocol === 'http:', value);
        continue;
      }
      assert.ok(url.pathname.startsWith(prefix), value);
      assert.ok(Object.hasOwn(outputs, decodeURIComponent(url.pathname.slice(prefix.length))), value);
    }
    const pdf = fs.readFileSync(path.join(publicRoot, unit.pdf));
    assert.equal(pdf.subarray(0, 5).toString('ascii'), '%PDF-');
  }
});
