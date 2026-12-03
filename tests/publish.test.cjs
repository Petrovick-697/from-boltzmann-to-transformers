const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

test('publicação: páginas, notas, PDFs e recursos funcionam no subcaminho do GitHub Pages', async () => {
  const { verify, publicRoot } = await import('../scripts/build.mjs');
  const { documents } = await import('../scripts/documents.mjs');
  const { outputs, targets } = verify();
  const host = 'https://preview.invalid';
  const prefix = '/from-boltzmann-to-transformers/';
  const anchors = new Map();
  const pages = new Map();
  for (const unit of documents) {
    const html = fs.readFileSync(path.join(publicRoot, unit.html), 'utf8');
    const ids = [...html.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/gi)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, 'Identificador duplicado em ' + unit.html);
    assert.ok(ids.includes(unit.entry), 'A âncora da unidade mudou: ' + unit.entry);
    const pageAnchors = new Set(ids);
    for (const label of targets[unit.pdf]) {
      assert.ok(pageAnchors.has(label), 'Rótulo LaTeX ausente em ' + unit.html + ': ' + label);
    }
    anchors.set(unit.html, pageAnchors);
    pages.set(unit.html, html);
  }
  for (const unit of documents) {
    const html = pages.get(unit.html);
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
      const target = decodeURIComponent(url.pathname.slice(prefix.length));
      assert.ok(Object.hasOwn(outputs, target), value);
      if (url.hash && anchors.has(target)) {
        assert.ok(anchors.get(target).has(decodeURIComponent(url.hash.slice(1))),
          unit.html + ' aponta para um destino ausente: ' + value);
      }
    }
    const pdf = fs.readFileSync(path.join(publicRoot, unit.pdf));
    assert.equal(pdf.subarray(0, 5).toString('ascii'), '%PDF-');
  }

  const { relations, pending } = require('../docs/dependencias.json');
  const logical = new Map();
  const recorded = new Set();
  function checkNode(node) {
    const [page, id] = node.split('#');
    assert.ok(id && anchors.get(page)?.has(id), 'Destino do grafo ausente: ' + node);
  }
  for (const { from, to, kind } of relations) {
    checkNode(from);
    checkNode(to);
    const key = JSON.stringify([from, to, kind]);
    assert.ok(!recorded.has(key), 'Relação duplicada: ' + key);
    recorded.add(key);
    if (kind === 'lógica' || kind === 'pré-requisito') {
      if (!logical.has(from)) logical.set(from, []);
      logical.get(from).push(to);
    }
  }
  for (const { from, question } of pending) {
    checkNode(from);
    assert.ok(question.trim(), 'Dependência pendente sem pergunta.');
  }
  const current = new Set();
  const checked = new Set();
  function checkCycle(node) {
    if (checked.has(node)) return;
    assert.ok(!current.has(node), 'Ciclo de dependência lógica em ' + node);
    current.add(node);
    for (const dependency of logical.get(node) ?? []) checkCycle(dependency);
    current.delete(node);
    checked.add(node);
  }
  for (const node of logical.keys()) checkCycle(node);
});
