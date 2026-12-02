const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const { prepare } = require('../assets/fluctuations.cjs');

function equalsFraction(actual, numerator, denominator) {
  assert.equal(actual.numerator * denominator, numerator * actual.denominator);
}

function enumerate(N, step) {
  const before = Array(N + 1).fill(0n);
  const conditioned = [Array(N + 1).fill(0n), Array(N + 1).fill(0n)];
  for (let mask = 0; mask < 2 ** N; mask++) {
    const bits = Array.from({ length: N }, (_, i) => (mask >> i) & 1);
    const k = bits.reduce((sum, bit) => sum + bit, 0);
    // Um peso para cada sequência independente; dois átomos para a
    // preparação compartilhada. Sem coeficientes binomiais nesta referência.
    const weight = BigInt(8 - step) + (k === 0 || k === N ? BigInt(step) * 2n ** BigInt(N - 1) : 0n);
    before[k] += weight;
    conditioned[bits[0]][k] += weight;
  }
  return { before, conditioned };
}

test('flutuações: enumeração de todos os microestados confere as três leis', () => {
  for (let N = 2; N <= 10; N++) for (let step = 0; step <= 8; step++) {
    const expected = enumerate(N, step);
    const result = prepare(N, step);
    assert.deepEqual(result.before.weights, expected.before);
    for (const b of [0, 1]) assert.deepEqual(result.conditioned[b].weights, expected.conditioned[b]);
  }
});

test('flutuações: momentos e decomposição conferem as fórmulas para todo N admitido', () => {
  for (let N = 2; N <= 64; N++) for (let step = 0; step <= 8; step++) {
    const result = prepare(N, step);
    const n = BigInt(N);
    const s = BigInt(step);
    const r = 8n + s * (n - 1n);
    const varianceNumerator = (8n - s) * n + s * n ** 2n;
    assert.equal(result.before.total, 8n * 2n ** n);
    equalsFraction(result.before.mean, n, 2n);
    equalsFraction(result.before.variance, varianceNumerator, 32n);
    equalsFraction(result.varianceFraction, varianceNumerator, 32n * n ** 2n);
    equalsFraction(result.covariance, s, 32n);
    equalsFraction(result.observationProbability, 1n, 2n);
    equalsFraction(result.within, (n - 1n) * (8n - s) * r, 256n);
    equalsFraction(result.between, r ** 2n, 256n);
    const within = result.within;
    const between = result.between;
    const total = result.before.variance;
    assert.equal((within.numerator * between.denominator + between.numerator * within.denominator) * total.denominator,
      total.numerator * within.denominator * between.denominator);
    for (const b of [0, 1]) {
      const conditional = result.conditioned[b];
      assert.equal(conditional.total * 2n, result.before.total);
      equalsFraction(conditional.mean, (8n - s) * (n - 1n) + 2n * r * BigInt(b), 16n);
      equalsFraction(conditional.variance, (n - 1n) * (8n - s) * r, 256n);
      conditional.probabilities.forEach((value, k) =>
        equalsFraction(value, conditional.weights[k], conditional.total));
    }
  }
});

test('flutuações: covariância e formas quadráticas conferem por enumeração', () => {
  const N = 4;
  const coefficients = [1n, -2n, 3n, -1n];
  for (let step = 0; step <= 8; step++) {
    let cross = 0n;
    let first = 0n;
    let second = 0n;
    const total = 128n;
    for (let mask = 0; mask < 16; mask++) {
      const bits = Array.from({ length: N }, (_, i) => BigInt((mask >> i) & 1));
      const weight = BigInt(8 - step) + (mask === 0 || mask === 15 ? 8n * BigInt(step) : 0n);
      const value = bits.reduce((sum, bit, i) => sum + coefficients[i] * bit, 0n);
      cross += bits[0] * bits[1] * weight;
      first += value * weight;
      second += value ** 2n * weight;
    }
    const result = prepare(N, step);
    equalsFraction(result.covariance, 4n * cross - total, 4n * total);
    const sum = coefficients.reduce((a, b) => a + b, 0n);
    const squares = coefficients.reduce((a, b) => a + b ** 2n, 0n);
    const formNumerator = BigInt(8 - step) * squares + BigInt(step) * sum ** 2n;
    assert.equal((second * total - first ** 2n) * 32n, formNumerator * total ** 2n);
  }
});

test('flutuações: independência e compartilhamento têm limites distintos em N=64', () => {
  const independent = prepare(64, 0);
  equalsFraction(independent.before.variance, 16n, 1n);
  equalsFraction(independent.varianceFraction, 1n, 256n);
  equalsFraction(independent.conditioned[0].variance, 63n, 4n);
  const shared = prepare(64, 8);
  equalsFraction(shared.before.variance, 1024n, 1n);
  equalsFraction(shared.varianceFraction, 1n, 4n);
  for (const b of [0, 1]) {
    assert.equal(shared.conditioned[b].variance.numerator, 0n);
    equalsFraction(shared.conditioned[b].mean, BigInt(64 * b), 1n);
    assert.equal(shared.conditioned[b].weights[64 * b], shared.conditioned[b].total);
    assert.equal(shared.conditioned[b].weights.filter(weight => weight !== 0n).length, 1);
  }
});

test('flutuações: entradas inválidas são recusadas e resultados são imutáveis', () => {
  for (const N of [1, 65, -1, 4.5, NaN, Infinity, '4', null]) assert.throws(() => prepare(N, 4), RangeError);
  for (const step of [-1, 9, 0.5, NaN, Infinity, '4', null]) assert.throws(() => prepare(4, step), RangeError);
  const result = prepare(8, 3);
  for (const value of [result, result.before, result.before.weights, result.before.probabilities,
    result.before.mean, result.conditioned, result.conditioned[0]]) assert.ok(Object.isFrozen(value));
});

test('flutuações: as exposições anteriores permanecem preservadas', () => {
  const folder = path.join(root, 'tex/sections');
  const original = {
    '00-introducao.tex': '83bcf91480a041a96e9a1c20290fff7aa3c32407d8fa04c17f289f8b38bfcfa6',
    '01-probabilidade.tex': '783baa9684a7783fd9c1967e144d2b83b21bdac3b1ae58f25874d60129a0b69c',
  };
  for (const [file, hash] of Object.entries(original)) {
    assert.equal(createHash('sha256').update(fs.readFileSync(path.join(folder, file))).digest('hex'), hash);
  }
});
