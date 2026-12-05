const assert = require('node:assert/strict');
const { test } = require('node:test');
const { compareOrder } = require('../assets/position-symmetry.cjs');

const orders = [
  [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0],
];

test('simetrias: somente a identidade conserva a máscara causal fixa', () => {
  for (const order of orders) {
    const identity = order.every((symbol, index) => symbol === index);
    const fixed = compareOrder(order, 'fixed');
    const transported = compareOrder(order, 'transported');
    const unrestricted = compareOrder(order, 'none');
    assert.equal(fixed.matches, identity);
    assert.equal(transported.matches, true);
    assert.equal(unrestricted.matches, true);
    for (const [i, symbol] of order.entries()) {
      assert.equal(fixed.recalculated[i].counts.filter(Boolean).length, i + 1);
      assert.equal(transported.recalculated[i].counts.filter(Boolean).length, symbol + 1);
      for (const [j, key] of order.entries()) {
        assert.equal(transported.recalculated[i].counts[j], fixed.original[symbol].counts[key]);
        assert.equal(unrestricted.recalculated[i].counts[j], unrestricted.original[symbol].counts[key]);
      }
    }
  }
});

test('simetrias: a inversão reproduz as leituras exatas da tabela em LaTeX', () => {
  const reverse = [2, 1, 0];
  const fixed = compareOrder(reverse, 'fixed');
  const transported = compareOrder(reverse, 'transported');
  const unrestricted = compareOrder(reverse, 'none');
  const values = rows => rows.map(row => row.numerator / row.denominator);
  assert.deepEqual(values(fixed.original), [0, 2, 21 / 4]);
  assert.deepEqual(values(fixed.recalculated), [9, 5, 3]);
  assert.deepEqual(values(fixed.permuted), [21 / 4, 2, 0]);
  assert.deepEqual(values(transported.recalculated), [21 / 4, 2, 0]);
  assert.deepEqual(values(unrestricted.recalculated), [21 / 4, 15 / 4, 3]);
  assert.throws(() => compareOrder([0, 0, 2], 'fixed'), RangeError);
  assert.throws(() => compareOrder(reverse, 'unknown'), RangeError);
});
