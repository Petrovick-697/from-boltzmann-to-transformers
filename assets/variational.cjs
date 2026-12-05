/* Menor distância e máxima entropia no simplex de três pesos. */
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

  function maximumEntropyLaw(mean) {
    if (mean === 1) return reference;
    // A troca dos resultados 0 e 2 preserva a entropia e evita cancelamento perto de 2.
    const reflected = mean > 1;
    const u = reflected ? 2 - mean : mean;
    const lastWeight = 2 * u ** 2 / (1 + 3 * u + Math.sqrt(1 + 6 * u - 3 * u ** 2));
    const [p0, p1, p2] = lawAt(u, lastWeight);
    return Object.freeze(reflected ? [p2, p1, p0] : [p0, p1, p2]);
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
      maximumEntropy: maximumEntropyLaw(mean),
      distance: Math.hypot(...minimum.map((weight, index) => weight - reference[index])),
    });
  }

  return Object.freeze({ reference, slice });
});
