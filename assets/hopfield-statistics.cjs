(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HopfieldStatistics = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function signSumCdf(trials) {
    const weights = new Float64Array(trials + 1);
    // Build relative binomial weights from the mode to avoid underflow at the start.
    const mode = Math.floor(trials / 2);
    weights[mode] = 1;
    for (let k = mode; k > 0; k -= 1) {
      weights[k - 1] = weights[k] * k / (trials - k + 1);
    }
    for (let k = mode; k < trials; k += 1) {
      weights[k + 1] = weights[k] * (trials - k) / (k + 1);
    }
    for (let k = 1; k <= trials; k += 1) weights[k] += weights[k - 1];
    const total = weights[trials];
    return cutoff => {
      const k = Math.floor((trials + cutoff) / 2);
      if (k < 0) return 0;
      if (k >= trials) return 1;
      return weights[k] / total;
    };
  }

  function profile(neurons, memories) {
    if (!Number.isInteger(neurons) || neurons < 2 || neurons > 200) {
      throw new RangeError('A rede deve ter entre 2 e 200 neurônios.');
    }
    if (!Number.isInteger(memories) || memories < 1 || memories > 60) {
      throw new RangeError('A rede deve armazenar entre 1 e 60 padrões.');
    }
    const trials = (memories - 1) * (neurons - 1);
    const cdf = signSumCdf(trials);
    const points = Array.from({ length: Math.floor(neurons / 2) + 1 }, (_, flips) => {
      const agreements = neurons - 2 * flips;
      const fraction = flips / neurons;
      const initiallyCorrect = cdf(-agreements);
      const initiallyWrong = cdf(-agreements - 1);
      const error = (1 - fraction) * initiallyCorrect + fraction * initiallyWrong;
      return { fraction, overlap: agreements / neurons, error };
    });
    return { points, deviation: Math.sqrt(trials) / neurons };
  }

  return Object.freeze({ profile });
});
