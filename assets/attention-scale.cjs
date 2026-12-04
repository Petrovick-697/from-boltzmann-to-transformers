/* Contagem binomial do desnível entre os escores de duas chaves. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./entropy.cjs'));
  } else {
    root.AttentionScale = factory(root.Entropy);
  }
})(typeof globalThis === 'object' ? globalThis : this, function (entropy) {
  'use strict';
  const threshold = Math.log(99);

  function profile(dimension) {
    if (!Number.isInteger(dimension) || dimension < 1 || dimension > 128) {
      throw new RangeError('A dimensão das chaves deve ser um inteiro entre 1 e 128.');
    }
    const trials = 2 * dimension;
    const scaledThreshold = threshold * Math.sqrt(dimension);
    let unscaledCount = 0n;
    let scaledCount = 0n;
    for (const { k, multiplicity } of entropy.profile(trials)) {
      const gap = Math.abs(2 * k - trials);
      if (gap >= threshold) unscaledCount += multiplicity;
      if (gap >= scaledThreshold) scaledCount += multiplicity;
    }
    const total = 2 ** trials;
    return {
      unscaled: Number(unscaledCount) / total,
      scaled: Number(scaledCount) / total,
      unscaledVariance: trials,
      scaledVariance: 2,
    };
  }

  return { profile };
});
