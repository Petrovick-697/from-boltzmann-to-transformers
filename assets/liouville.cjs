/* Interseção exata de setores para a malha angular usada na bancada. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.LiouvilleLab = model;
})(globalThis, function () {
  'use strict';
  const cells = 4;
  const subdivisions = 4;
  const steps = cells * subdivisions;
  const fineEntropy = -Math.log(cells);

  function frame(step) {
    if (!Number.isInteger(step) || step < 0 || step > steps) {
      throw new RangeError('O passo deve pertencer ao intervalo de uma volta.');
    }
    const cell = Math.floor(step / subdivisions) % cells;
    const remainder = step % subdivisions;
    const weights = Array(cells).fill(0);
    weights[cell] = subdivisions - remainder;
    weights[(cell + 1) % cells] = remainder;
    const measuredEntropy = weights.reduce((entropy, count) => {
      if (count === 0) return entropy;
      const probability = count / subdivisions;
      return entropy - probability * Math.log(cells * probability);
    }, 0);
    return { weights, measuredEntropy };
  }

  return Object.freeze({ steps, subdivisions, fineEntropy, frame });
});
