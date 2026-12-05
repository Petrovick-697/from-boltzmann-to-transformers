const assert = require('node:assert/strict');
const { test } = require('node:test');
const { reference, slice } = require('../assets/variational.cjs');

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' difere de ' + expected);
}

test('variacional: os extremos e os dois ótimos são leis com a média prescrita', () => {
  for (let index = 0; index <= 160; index++) {
    const mean = index / 80;
    const { start, end, minimum, maximumEntropy } = slice(mean);
    for (const [p0, p1, p2] of [start, end, minimum, maximumEntropy]) {
      assert.ok(p0 >= 0 && p1 >= 0 && p2 >= 0);
      close(p0 + p1 + p2, 1);
      close(p1 + 2 * p2, mean);
    }
    assert.ok(start[2] <= minimum[2] && minimum[2] <= end[2]);
    assert.ok(start[2] <= maximumEntropy[2] && maximumEntropy[2] <= end[2]);
    close(end[1], 0);
    close(mean <= 1 ? start[2] : start[0], 0);
  }
});

test('variacional: os pesos de máxima entropia satisfazem a condição interior', () => {
  const means = Array.from({ length: 159 }, (_, index) => (index + 1) / 80);
  for (const mean of [1e-12, ...means, 2 - 1e-12]) {
    const [p0, p1, p2] = slice(mean).maximumEntropy;
    assert.ok(p0 > 0 && p1 > 0 && p2 > 0);
    close(Math.log(p0) - 2 * Math.log(p1) + Math.log(p2), 0);
  }
});

test('variacional: os dois critérios diferem na borda e coincidem nos casos exatos', () => {
  assert.deepEqual(slice(0).maximumEntropy, slice(0).minimum);
  assert.deepEqual(slice(1).maximumEntropy, reference);
  assert.deepEqual(slice(2).maximumEntropy, slice(2).minimum);
  const quarter = slice(1 / 4);
  close(quarter.maximumEntropy[2], (7 - Math.sqrt(37)) / 24);
  assert.equal(quarter.minimum[2], 0);
  assert.deepEqual(slice(7 / 4).maximumEntropy, [...quarter.maximumEntropy].reverse());
});

test('variacional: o mínimo verifica a desigualdade de primeira ordem em todo o corte', () => {
  for (let index = 0; index <= 160; index++) {
    const { start, end, minimum } = slice(index / 80);
    for (const point of [start, end]) {
      // Testar os dois extremos basta porque o produto é afim no ponto.
      const derivative = point.reduce((sum, weight, i) =>
        sum + (minimum[i] - reference[i]) * (weight - minimum[i]), 0);
      assert.ok(derivative >= -1e-12, derivative);
    }
  }
});

test('variacional: o centro, os limiares e as duas bordas dão as leis esperadas', () => {
  assert.deepEqual(slice(1).minimum, reference);
  assert.equal(slice(1).distance, 0);
  assert.deepEqual(slice(0).minimum, [1, 0, 0]);
  assert.deepEqual(slice(2).minimum, [0, 0, 1]);
  assert.deepEqual(slice(1 / 4).minimum, [3 / 4, 1 / 4, 0]);
  assert.deepEqual(slice(7 / 4).minimum, [0, 1 / 4, 3 / 4]);
  close(slice(1 / 3).minimum[2], 0);
  close(slice(5 / 3).minimum[0], 0);
  close(slice(1 / 4).distance ** 2, 7 / 24);
  close(slice(0).distance ** 2, 2 / 3);
});

test('variacional: o modelo rejeita médias fora do intervalo ou não numéricas', () => {
  for (const mean of [-1, 3, NaN, Infinity, '1', null]) {
    assert.throws(() => slice(mean), RangeError);
  }
});
