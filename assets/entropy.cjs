/* Multiplicidades exatas de duas caixas, sem DOM nem amostragem. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.Entropy = model;
})(globalThis, function () {
  'use strict';

  const sizes = Object.freeze([4, 8, 16, 32, 64, 128, 256]);
  const verticalLimit = Math.LN2;

  function binaryEntropy(q) {
    if (!Number.isFinite(q) || q < 0 || q > 1) {
      throw new RangeError('A fração deve pertencer ao intervalo [0, 1].');
    }
    if (q === 0 || q === 1) return 0;
    return -q * Math.log(q) - (1 - q) * Math.log1p(-q);
  }

  function profile(N) {
    if (!Number.isInteger(N) || N < 1 || N > sizes.at(-1)) {
      throw new RangeError('O número de partículas deve ser inteiro entre 1 e 256.');
    }
    const rows = [];
    let multiplicity = 1n;
    for (let k = 0; k <= N; k++) {
      const fraction = k / N;
      // Para N ≤ 256 a conversão cabe no intervalo de Number.
      // Somente o logaritmo é aproximado. A contagem fica em BigInt.
      const logPerParticle = Math.log(Number(multiplicity)) / N;
      const entropy = binaryEntropy(fraction);
      const gap = entropy - logPerParticle;
      rows.push(Object.freeze({
        k, fraction, multiplicity, logPerParticle, entropy, gap,
        matchedMass: Math.exp(-N * gap),
      }));
      if (k < N) multiplicity = multiplicity * BigInt(N - k) / BigInt(k + 1);
    }
    return Object.freeze(rows);
  }

  return Object.freeze({ sizes, verticalLimit, binaryEntropy, profile });
});
