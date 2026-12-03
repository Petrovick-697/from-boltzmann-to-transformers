const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const { distribution, fraction } = require('../assets/occupancy.cjs');
const buildModule = () => import(pathToFileURL(path.join(root, 'scripts/build.mjs')).href);

test('introdução: contagem exata por enumeração das sequências livres e de paridade par', () => {
  for (let N = 1; N <= 12; N += 1) {
    const expected = Array(N + 1).fill(0n);
    const even = Array(N + 1).fill(0n);
    const pairs = Array(4).fill(0n);
    for (let mask = 0; mask < 2 ** N; mask += 1) {
      const n = mask.toString(2).split('').filter(bit => bit === '1').length;
      expected[n] += 1n;
      if (n % 2 === 0) {
        even[n] += 1n;
        pairs[mask % 4] += 1n;
      }
    }
    assert.deepEqual(distribution(N).rows.map(row => row.count), expected);
    const parity = distribution(N, 'even-parity');
    assert.deepEqual(parity.rows.map(row => row.count), even);
    assert.equal(parity.total, even.reduce((sum, count) => sum + count, 0n));
    if (N >= 3) assert.deepEqual(pairs, Array(4).fill(parity.total / 4n));
  }
});

test('introdução: as três preparações têm a mesma média e leis de ocupação distintas', () => {
  for (const N of [4, 8, 16, 32, 64]) {
    for (const preparation of ['independent', 'together', 'even-parity']) {
      const result = distribution(N, preparation);
      const { rows, total, weightedCount, bandCount } = result;
      assert.equal(rows.reduce((sum, row) => sum + row.count, 0n), total);
      assert.equal(2n * weightedCount, BigInt(N) * total);
      const fourVariance = rows.reduce((sum, row) => sum + BigInt((2 * row.n - N) ** 2) * row.count, 0n);
      assert.equal(fourVariance, BigInt(preparation === 'together' ? N * N : N) * total);
      if (preparation === 'together') assert.equal(bandCount, 0n);
      rows.forEach((row, n) => assert.equal(row.count, rows[N - n].count));
    }
  }
  const four = distribution(4);
  assert.deepEqual(four.rows.map(row => row.count), [1n, 4n, 6n, 4n, 1n]);
  assert.deepEqual(fraction(four.bandCount, four.total), { numerator: 7n, denominator: 8n });
  const parity = distribution(4, 'even-parity');
  assert.equal(parity.total, 8n);
  assert.deepEqual(parity.rows.map(row => row.count), [1n, 0n, 6n, 0n, 1n]);
  assert.deepEqual(fraction(parity.bandCount, parity.total), { numerator: 3n, denominator: 4n });
});

test('introdução: variância exata da fração de ocupação para todos os N a partir de 3', () => {
  for (let N = 3; N <= 64; N += 1) {
    for (const preparation of ['independent', 'together', 'even-parity']) {
      const { varianceNumerator, varianceDenominator } = distribution(N, preparation);
      const denominator = 4n * BigInt(preparation === 'together' ? 1 : N);
      assert.deepEqual(fraction(varianceNumerator, varianceDenominator), { numerator: 1n, denominator });
    }
  }
});

test('introdução: entradas inválidas e redução exata de frações', () => {
  for (const N of [0, -1, 65, 1.5, NaN, '4']) assert.throws(() => distribution(N), RangeError);
  assert.throws(() => distribution(4, 'unknown'), RangeError);
  assert.deepEqual(fraction(0n, 16n), { numerator: 0n, denominator: 1n });
  assert.deepEqual(fraction(6n, 16n), { numerator: 3n, denominator: 8n });
  assert.throws(() => fraction(1n, 0n), TypeError);
});

test('introdução: derivados íntegros e identidade visual preservada byte a byte', async () => {
  const { verify, publicRoot } = await buildModule();
  verify();
  for (const [file, source] of [
    ['course.css', 'calculus/course.css'], ['latex.js', 'calculus/latex.js'],
    ['vendor/calculus/LICENSE', 'calculus/LICENSE'],
    ['vendor/katex/katex.min.js', 'katex/katex.min.js'], ['vendor/katex/katex.min.css', 'katex/katex.min.css'],
  ]) {
    assert.deepEqual(fs.readFileSync(path.join(publicRoot, 'assets', file)), fs.readFileSync(path.join(root, 'vendor', source)));
  }
});

test('introdução: uma edição manual de um derivado é recusada', async t => {
  const { verify, publicRoot } = await buildModule();
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'boltzmann-introducao-'));
  // Diretório novo criado por este teste, validado antes da remoção recursiva.
  assert.equal(path.dirname(fs.realpathSync(temporary)), fs.realpathSync(os.tmpdir()));
  t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
  fs.cpSync(publicRoot, temporary, { recursive: true });
  fs.appendFileSync(path.join(temporary, 'index.html'), '\nconteúdo indevido');
  assert.throws(() => verify(temporary), /Derivado alterado: index.html/);
});
