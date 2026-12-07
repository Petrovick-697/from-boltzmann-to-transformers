/* Partilha microcanônica entre dois gases ideais. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.MicrocanonicalLab = model;
})(globalThis, function () {
  'use strict';
  const min = 1;
  const max = 32;
  const maxB = 3 * max;

  function frame(particlesA, countB) {
    if (!Number.isInteger(particlesA) || particlesA < min || particlesA > max) {
      throw new RangeError('O número de partículas de A deve estar no intervalo da bancada.');
    }
    const particlesB = countB === undefined ? 3 * particlesA : countB;
    if (!Number.isInteger(particlesB) || particlesB < min || particlesB > maxB) {
      throw new RangeError('O número de partículas de B deve estar no intervalo da bancada.');
    }
    const a = 3 * particlesA / 2;
    const b = 3 * particlesB / 2;
    const mode = (a - 1) / (a + b - 2);
    const mean = a / (a + b);
    const variance = mean * (1 - mean) / (a + b + 1);
    const logWeight = x => (a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x);
    const peak = logWeight(mode);

    function profile(x) {
      if (!Number.isFinite(x) || x < 0 || x > 1) {
        throw new RangeError('A fração de energia deve estar entre zero e um.');
      }
      if (x === 0 || x === 1) return 0;
      return Math.exp(logWeight(x) - peak);
    }

    return Object.freeze({ particlesA, particlesB, mode, mean, variance, profile });
  }

  return Object.freeze({ min, max, maxB, frame });
});
