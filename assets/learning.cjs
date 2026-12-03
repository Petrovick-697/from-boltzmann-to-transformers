/* Ajuste de Bernoulli, com avaliação sob uma população fixada. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./information.cjs').binaryLoss);
  } else {
    root.LearningLab = factory(root.InformationLab.binaryLoss);
  }
})(globalThis, function (binaryLoss) {
  'use strict';
  const sampleSize = 10;
  const population = 3 / 5;
  const maxExponent = 12;

  function fit(successes, exponent) {
    if (!Number.isInteger(successes) || successes < 0 || successes > sampleSize
        || !Number.isInteger(exponent) || exponent < 0 || exponent > maxExponent) {
      throw new RangeError('Informe contagens inteiras válidas para a amostra e a priori.');
    }

    function curve(positive, total) {
      const peak = positive / total;
      const minimumLoss = binaryLoss(peak, peak);
      return Object.freeze({
        peak,
        risk: binaryLoss(population, peak),
        relativeHeight: theta => Math.exp(-total * Math.max(0, binaryLoss(peak, theta) - minimumLoss)),
      });
    }

    return Object.freeze({
      likelihood: curve(successes, sampleSize),
      posterior: curve(successes + exponent, sampleSize + 2 * exponent),
    });
  }

  return Object.freeze({ sampleSize, population, maxExponent, fit });
});
