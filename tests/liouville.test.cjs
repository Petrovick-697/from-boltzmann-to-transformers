const assert = require('node:assert/strict');
const { test } = require('node:test');
const { steps, subdivisions, fineEntropy, frame } = require('../assets/liouville.cjs');

test('Liouville: os pesos coincidem com a sobreposição angular para todas as rotações', () => {
  for (let step = 0; step <= steps; step++) {
    for (let partitionStep = 0; partitionStep <= steps; partitionStep++) {
      const expected = [0, 0, 0, 0];
      for (let bin = 0; bin < steps; bin++) {
        const source = (bin - step + steps) % steps;
        const relativeBin = (bin - partitionStep + steps) % steps;
        if (source < subdivisions) expected[Math.floor(relativeBin / subdivisions)]++;
      }
      const { weights, measuredEntropy } = frame(step, partitionStep);
      assert.deepEqual(weights, expected);
      assert.equal(weights.reduce((sum, count) => sum + count, 0), subdivisions);
      assert.ok(measuredEntropy >= fineEntropy);
    }
  }
});

test('Liouville: a entropia varia na partição fixa e é constante na partição transportada', () => {
  assert.equal(frame(0).measuredEntropy, fineEntropy);
  assert.equal(frame(steps / 8).measuredEntropy, -Math.log(2));
  assert.equal(frame(steps / 4).measuredEntropy, fineEntropy);
  assert.deepEqual(frame(steps), frame(0));
  for (let step = 0; step <= steps; step++) assert.deepEqual(frame(step, step), frame(0));
  for (const step of [-1, 0.5, steps + 1]) {
    assert.throws(() => frame(step), RangeError);
    assert.throws(() => frame(0, step), RangeError);
  }
});
