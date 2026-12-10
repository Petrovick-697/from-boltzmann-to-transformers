/* Compara a marginal de um reservatório finito com a lei inferida da mesma média. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./canonical.cjs'));
  else root.GibbsInferenceLab = factory(root.CanonicalLab);
})(globalThis, function (reservoir) {
  'use strict';
  const { min, max, step } = reservoir;

  function inferThreeLevels(mean) {
    // Raiz positiva de (2 - mean) r² + (1 - mean) r - mean = 0.
    const difference = 1 - mean;
    const ratio = 2 * mean / (difference + Math.sqrt(difference ** 2 + 4 * mean * (2 - mean)));
    const normalizer = 1 + ratio + ratio ** 2;
    return Object.freeze([1, ratio, ratio ** 2].map(weight => weight / normalizer));
  }

  function frame(particles, accessibleOnly = false) {
    const { finite: physical } = reservoir.frame(particles);
    const mean = physical[1] + 2 * physical[2];
    // Neste modelo, somente o terceiro nível pode ficar inacessível.
    const excludeThird = accessibleOnly && physical[2] === 0;
    const inferred = excludeThird
      ? Object.freeze([1 - mean, mean, 0])
      : inferThreeLevels(mean);
    const entropyGap = physical.reduce((sum, probability, index) => {
      if (probability === 0) return sum;
      return sum + probability * Math.log(probability / inferred[index]);
    }, 0);
    const physicalRatio = physical[0] * physical[2] / physical[1] ** 2;
    const inferredRatio = excludeThird ? 0 : 1;
    return Object.freeze({ physical, inferred, mean, entropyGap, physicalRatio, inferredRatio });
  }

  return Object.freeze({ min, max, step, frame });
});
