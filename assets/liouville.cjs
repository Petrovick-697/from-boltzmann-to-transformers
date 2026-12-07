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

  function frame(step, partitionStep = 0) {
    if (![step, partitionStep].every(value => Number.isInteger(value) && value >= 0 && value <= steps)) {
      throw new RangeError('As rotações do setor e da partição devem estar entre zero e uma volta.');
    }
    const relativeStep = (step - partitionStep + steps) % steps;
    const cell = Math.floor(relativeStep / subdivisions);
    const remainder = relativeStep % subdivisions;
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
