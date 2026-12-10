/* Três microestados acoplados a um gás ideal com U/epsilon = 3 N_R/2 - 1. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.CanonicalLab = model;
})(globalThis, function () {
  'use strict';
  const min = 2;
  const max = 64;
  const step = 2;
  const levels = [0, 1, 2];

  function normalize(weights) {
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    return Object.freeze(weights.map(weight => weight / total));
  }

  const limit = normalize(levels.map(level => Math.exp(-level)));

  function totalVariation(first, second) {
    return first.reduce((sum, probability, index) => sum + Math.abs(probability - second[index]), 0) / 2;
  }

  function frame(particles) {
    if (!Number.isInteger(particles) || particles < min || particles > max || particles % step !== 0) {
      throw new RangeError('O número de partículas deve ser par e pertencer ao intervalo da bancada.');
    }
    const capacity = 3 * particles / 2 - 1;
    const finite = normalize(levels.map(level => {
      if (level >= capacity) return 0;
      return Math.exp(capacity * Math.log1p(-level / capacity));
    }));
    const quadratic = normalize(levels.map(level => Math.exp(-level - level ** 2 / (2 * capacity))));
    const distances = Object.freeze({
      limit: totalVariation(finite, limit),
      quadratic: totalVariation(finite, quadratic),
    });
    return Object.freeze({ capacity, finite, limit, quadratic, distances });
  }

  return Object.freeze({ min, max, step, frame });
});
