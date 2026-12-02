/* Projeção euclidiana no simplex de três pesos com média prescrita. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.VariationalLab = model;
})(globalThis, function () {
  'use strict';

  const reference = Object.freeze([1 / 3, 1 / 3, 1 / 3]);

  function lawAt(mean, lastWeight) {
    return Object.freeze([1 - mean + lastWeight, mean - 2 * lastWeight, lastWeight]);
  }

  function slice(mean) {
    if (!Number.isFinite(mean) || mean < 0 || mean > 2) {
      throw new RangeError('A média deve pertencer ao intervalo [0, 2].');
    }
    const lower = Math.max(0, mean - 1);
    const upper = mean / 2;
    const stationary = mean / 2 - 1 / 6;
    const minimum = mean === 1 ? reference : lawAt(mean, Math.max(lower, stationary));
    return Object.freeze({
      start: lawAt(mean, lower),
      end: lawAt(mean, upper),
      minimum,
      distance: Math.hypot(...minimum.map((weight, index) => weight - reference[index])),
    });
  }

  return Object.freeze({ reference, slice });
});
