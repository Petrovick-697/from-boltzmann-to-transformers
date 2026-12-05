/* Pesos exatos para os três símbolos do exemplo de simetria. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PositionSymmetry = factory();
  }
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const initialOrder = [0, 1, 2];
  const values = [0, 3, 9];
  const modes = ['none', 'fixed', 'transported'];

  function read(order, maskOrder) {
    return order.map((symbol, row) => {
      const counts = order.map((key, column) => {
        if (maskOrder && maskOrder[column] > maskOrder[row]) return 0;
        return key === symbol ? 2 : 1;
      });
      const denominator = counts.reduce((sum, count) => sum + count, 0);
      const numerator = counts.reduce((sum, count, column) => sum + count * values[order[column]], 0);
      return { counts, numerator, denominator };
    });
  }

  function compareOrder(order, mode) {
    if (!Array.isArray(order) || order.length !== initialOrder.length ||
        !initialOrder.every(symbol => order.includes(symbol))) {
      throw new RangeError('A ordem deve conter os três símbolos uma vez cada.');
    }
    if (!modes.includes(mode)) throw new RangeError('Máscara desconhecida.');

    const originalMask = mode === 'none' ? null : initialOrder;
    const currentMask = mode === 'transported' ? order : originalMask;
    const original = read(initialOrder, originalMask);
    const recalculated = read(order, currentMask);
    const permuted = order.map(symbol => {
      const { numerator, denominator } = original[symbol];
      return { numerator, denominator };
    });
    const matches = recalculated.every((row, index) => {
      const expected = permuted[index];
      return row.numerator * expected.denominator === expected.numerator * row.denominator;
    });
    return { original, recalculated, permuted, matches };
  }

  return { compareOrder };
});
