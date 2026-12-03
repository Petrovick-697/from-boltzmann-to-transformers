/* Entropia e perda logarítmica no canal binário simétrico com fonte uniforme. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.InformationLab = api;
})(globalThis, function () {
  'use strict';

  function binaryLoss(actual, forecast) {
    if (!(actual >= 0 && actual <= 1 && forecast >= 0 && forecast <= 1)) {
      throw new RangeError('As probabilidades devem pertencer a [0, 1].');
    }
    const flip = actual > 0 ? -actual * Math.log(forecast) : 0;
    const unchanged = actual < 1 ? -(1 - actual) * Math.log1p(-forecast) : 0;
    return flip + unchanged;
  }

  function frame(actual, forecast) {
    const entropy = binaryLoss(actual, actual);
    const crossEntropy = binaryLoss(actual, forecast);
    return Object.freeze({
      entropy,
      crossEntropy,
      // Uma diferença negativa residual só pode vir do arredondamento.
      divergence: Math.max(0, crossEntropy - entropy),
      mutualInformation: Math.LN2 - entropy,
    });
  }

  return Object.freeze({ binaryLoss, frame });
});
