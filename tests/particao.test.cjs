const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, step, frame } = require('../assets/partition.cjs');

test('partição: enumerar os quatro estados recupera a média e a covariância em forma fechada', () => {
  for (let coupling = min; coupling <= max; coupling += step) {
    for (let field = min; field <= max; field += step) {
      const { mean, covariance } = frame(coupling, field);
      const expectedMean = Math.tanh(coupling) * Math.tanh(field);
      const expectedCovariance = Math.tanh(coupling) * (1 - Math.tanh(field) ** 2);
      assert.ok(Math.abs(mean - expectedMean) < 1e-13);
      assert.ok(Math.abs(covariance - expectedCovariance) < 1e-13);
    }
  }
});

test('partição: a diferença central da média concorda com a resposta cruzada', () => {
  const delta = 1e-5;
  for (const coupling of [-2, -1, 0, 1, 2]) {
    for (const field of [-1.5, -0.25, 0, 0.25, 1.5]) {
      const difference = frame(coupling, field + delta).mean - frame(coupling, field - delta).mean;
      assert.ok(Math.abs(difference / (2 * delta) - frame(coupling, field).covariance) < 1e-9);
    }
  }
  for (const input of [-3, 3, NaN, '1']) assert.throws(() => frame(input, 0), RangeError);
});
