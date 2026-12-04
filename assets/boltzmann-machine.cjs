(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BoltzmannMachine = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function relativeLogLikelihood(dataAlignment, coupling) {
    const squared = coupling * coupling;
    return dataAlignment * Math.log1p(squared) + (1 - dataAlignment) * Math.log1p(-squared);
  }

  function exact(dataAlignment, coupling) {
    const squared = coupling * coupling;
    const alignment = (1 + squared) / 2;
    const positive = dataAlignment * 4 * coupling / (1 + squared);
    const negative = 2 * coupling;
    return { alignment, positive, negative, gradient: positive - negative };
  }

  function estimateFreeMoment(coupling, steps, random = Math.random) {
    const u = Math.atanh(coupling);
    const spins = [1, 1, 1];
    let total = 0;
    for (let step = 0; step < steps; step += 1) {
      const site = Math.floor(random() * spins.length);
      const neighbors = site === 2 ? spins[0] + spins[1] : spins[2];
      const probability = (1 + Math.tanh(u * neighbors)) / 2;
      spins[site] = random() < probability ? 1 : -1;
      total += spins[2] * (spins[0] + spins[1]);
    }
    return total / steps;
  }

  return { exact, relativeLogLikelihood, estimateFreeMoment };
});
