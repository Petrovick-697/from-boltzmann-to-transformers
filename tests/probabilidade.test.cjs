const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const { prepare } = require('../assets/bayes.cjs');

test('probabilidade: mistura e posterior contra enumeração independente dos pares protocolo-configuração', () => {
  for (let prior = 0; prior <= 8; prior += 1) {
    const weights = [Array(5).fill(0n), Array(5).fill(0n)];
    for (let mask = 0; mask < 16; mask += 1) {
      const n = mask.toString(2).replaceAll('0', '').length;
      weights[0][n] += BigInt(8 - prior);
      if (mask === 0 || mask === 15) weights[1][n] += BigInt(8 * prior);
    }
    for (let n = 0; n <= 4; n += 1) {
      const result = prepare(prior, n);
      assert.deepEqual(result.independent, weights[0]);
      assert.deepEqual(result.shared, weights[1]);
      assert.equal(result.marginal.reduce((a, b) => a + b), 128n);
      const sum = weights[0][n] + weights[1][n];
      assert.equal(result.observation.numerator * 128n, result.observation.denominator * sum);
      for (let h = 0; h <= 1; h += 1) {
        const row = result.hypotheses[h];
        assert.equal(row.joint.numerator * 128n, row.joint.denominator * weights[h][n]);
        if (sum === 0n) assert.equal(row.posterior, null);
        else assert.equal(row.posterior.numerator * sum, row.posterior.denominator * weights[h][n]);
      }
    }
  }
});

test('probabilidade: o exemplo de Bayes e os extremos do modelo são exatos', () => {
  const base = prepare(4, 4);
  assert.deepEqual(base.observation, { numerator: 9n, denominator: 32n });
  assert.deepEqual(base.hypotheses[1].posterior, { numerator: 8n, denominator: 9n });
  assert.equal(prepare(8, 2).normalizer, 0n);
  assert.equal(prepare(8, 2).hypotheses[0].posterior, null);
  assert.equal(prepare(0, 2).hypotheses[1].posterior.numerator, 0n);
  assert.equal(prepare(8, 4).hypotheses[1].posterior.numerator, 1n);
  // A lei de uma preparação continua definida com peso anterior zero.
  assert.deepEqual(prepare(8, 4).hypotheses[0].likelihood, { numerator: 1n, denominator: 16n });
});

test('probabilidade: condicionamento da contagem e independência por pares', () => {
  const atoms = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'));
  const count = predicate => atoms.filter(predicate).length;
  const left = s => s[0] === '1';
  const second = s => s[1] === '1';
  const same = s => s[0] === s[1];
  const n = s => [...s].filter(x => x === '1').length;
  assert.equal(count(s => left(s) && n(s) === 1), 1);
  assert.equal(count(s => n(s) === 1), 4);
  assert.equal(count(s => left(s) && second(s) && n(s) === 2), 1);
  assert.equal(count(s => n(s) === 2), 6);
  for (const pair of [[left, second], [left, same], [second, same]]) {
    assert.equal(count(s => pair[0](s) && pair[1](s)) * 16, count(pair[0]) * count(pair[1]));
  }
  assert.equal(count(s => left(s) && second(s) && same(s)), 4);
  assert.notEqual(4 * 16 * 16, count(left) * count(second) * count(same));
});

test('probabilidade: entradas fora do modelo não produzem probabilidades', () => {
  for (const prior of [-1, 9, 0.5, NaN, '4']) assert.throws(() => prepare(prior, 2), RangeError);
  for (const n of [-1, 5, 0.5, NaN, '2']) assert.throws(() => prepare(4, n), RangeError);
});

test('probabilidade: a introdução canônica permanece preservada e a nova unidade é separada', () => {
  const { createHash } = require('node:crypto');
  const file = 'tex/sections/00-introducao.tex';
  // Hash da versão entregue na introdução; funciona também em checkouts rasos de CI.
  const old = '83bcf91480a041a96e9a1c20290fff7aa3c32407d8fa04c17f289f8b38bfcfa6';
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex'), old);
  assert.ok(fs.existsSync(path.join(root, 'dist/probabilidade.pdf')));
});
