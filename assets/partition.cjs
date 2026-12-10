/* Contagem dos quatro estados dos dois spins com h_1 = 0. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.PartitionLab = model;
})(globalThis, function () {
  'use strict';
  const min = -2;
  const max = 2;
  const step = 0.25;
  const spins = [-1, 1];

  function frame(coupling, field) {
    for (const value of [coupling, field]) {
      if (!Number.isFinite(value) || value < min || value > max) {
        throw new RangeError('Acoplamento e campo devem pertencer ao intervalo da bancada.');
      }
    }
    let partition = 0;
    let first = 0;
    let second = 0;
    let product = 0;
    for (const s1 of spins) {
      for (const s2 of spins) {
        const weight = Math.exp(coupling * s1 * s2 + field * s2);
        partition += weight;
        first += s1 * weight;
        second += s2 * weight;
        product += s1 * s2 * weight;
      }
    }
    const mean = first / partition;
    const meanSecond = second / partition;
    const covariance = product / partition - mean * meanSecond;
    const varianceFirst = 1 - mean ** 2;
    const varianceSecond = 1 - meanSecond ** 2;
    return Object.freeze({ mean, covariance, meanSecond, varianceFirst, varianceSecond });
  }

  return Object.freeze({ min, max, step, frame });
});
