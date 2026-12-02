const assert = require('node:assert/strict');
const { test } = require('node:test');
const { steps, subdivisions, fineEntropy, frame } = require('../assets/liouville.cjs');

test('Liouville: as interseções do setor girado coincidem com a contagem de ângulos da malha', () => {
  for (let step = 0; step <= steps; step++) {
    const expected = [0, 0, 0, 0];
    for (let bin = 0; bin < steps; bin++) {
      const source = (bin - step + steps) % steps;
      if (source < subdivisions) expected[Math.floor(bin / subdivisions)]++;
    }
    const { weights, measuredEntropy } = frame(step);
    assert.deepEqual(weights, expected);
    assert.equal(weights.reduce((sum, count) => sum + count, 0), subdivisions);
    assert.ok(measuredEntropy >= fineEntropy);
  }
});

test('Liouville: a entropia da partição aumenta e retorna sem alteração da entropia fina', () => {
  assert.equal(frame(0).measuredEntropy, fineEntropy);
  assert.equal(frame(steps / 8).measuredEntropy, -Math.log(2));
  assert.equal(frame(steps / 4).measuredEntropy, fineEntropy);
  assert.deepEqual(frame(steps), frame(0));
  for (const step of [-1, 0.5, steps + 1]) assert.throws(() => frame(step), RangeError);
});
