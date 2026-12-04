(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RestrictedBoltzmann = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function twoSpinExample(dataFrequency, coupling, steps) {
    const initialMean = 2 * dataFrequency - 1;
    const memory = coupling ** (2 * steps);
    return {
      positiveFrequency: (1 + initialMean * memory) / 2,
      sameSign: (1 + coupling * coupling) / 2,
      exactGradient: initialMean,
      contrastiveGradient: initialMean * (1 - memory),
    };
  }

  return { twoSpinExample };
});
