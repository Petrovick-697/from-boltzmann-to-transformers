const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, step, frame } = require('../assets/partition.cjs');

test('partição: os quatro estados recuperam as médias e a matriz de covariância em forma fechada', () => {
  for (let coupling = min; coupling <= max; coupling += step) {
    for (let field = min; field <= max; field += step) {
      const { mean, meanSecond, varianceFirst, varianceSecond, covariance } = frame(coupling, field);
      const expectedMeanSecond = Math.tanh(field);
      const expectedMean = Math.tanh(coupling) * expectedMeanSecond;
      const expectedVarianceSecond = 1 - expectedMeanSecond ** 2;
      const expectedCovariance = Math.tanh(coupling) * expectedVarianceSecond;
      assert.ok(Math.abs(mean - expectedMean) < 1e-13);
      assert.ok(Math.abs(meanSecond - expectedMeanSecond) < 1e-13);
      assert.ok(Math.abs(varianceFirst - (1 - expectedMean ** 2)) < 1e-13);
      assert.ok(Math.abs(varianceSecond - expectedVarianceSecond) < 1e-13);
      assert.ok(Math.abs(covariance - expectedCovariance) < 1e-13);
      assert.ok(varianceFirst * varianceSecond >= covariance ** 2);
    }
  }
});

test('partição: as diferenças centrais das médias dão a coluna da Hessiana correspondente ao segundo campo', () => {
  const delta = 1e-5;
  for (const coupling of [-2, -1, 0, 1, 2]) {
    for (const field of [-1.5, -0.25, 0, 0.25, 1.5]) {
      const before = frame(coupling, field - delta);
      const after = frame(coupling, field + delta);
      const { covariance, varianceSecond } = frame(coupling, field);
      const slopeFirst = (after.mean - before.mean) / (2 * delta);
      const slopeSecond = (after.meanSecond - before.meanSecond) / (2 * delta);
      assert.ok(Math.abs(slopeFirst - covariance) < 1e-9);
      assert.ok(Math.abs(slopeSecond - varianceSecond) < 1e-9);
    }
  }
  for (const input of [-3, 3, NaN, '1']) assert.throws(() => frame(input, 0), RangeError);
});
