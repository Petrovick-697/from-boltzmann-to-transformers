/* Contagens inteiras exatas. Sem DOM, amostragem ou dependências externas. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Occupancy = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function distribution(N, preparation = 'independent') {
    if (!Number.isInteger(N) || N < 1 || N > 64) {
      throw new RangeError('N deve ser inteiro entre 1 e 64.');
    }
    if (!['independent', 'together', 'even-parity'].includes(preparation)) {
      throw new RangeError('Preparação desconhecida.');
    }

    const counts = Array(N + 1).fill(0n);
    let total;
    if (preparation === 'together') {
      counts[0] = counts[N] = 1n;
      total = 2n;
    } else {
      // C_{k+1}(n) = C_k(n) + C_k(n-1). Atualizar em ordem decrescente.
      counts[0] = 1n;
      for (let k = 1; k <= N; k += 1) {
        for (let n = k; n >= 1; n -= 1) counts[n] += counts[n - 1];
      }
      total = 1n << BigInt(N);
      if (preparation === 'even-parity') {
        // Inverter o lado de uma partícula emparelha sequências de paridades opostas.
        for (let n = 1; n <= N; n += 2) counts[n] = 0n;
        total /= 2n;
      }
    }

    const rows = counts.map((count, n) => ({
      n, count,
      probability: Number(count) / Number(total),
      central: 4 * n >= N && 4 * n <= 3 * N,
    }));
    const bandCount = rows.reduce((sum, row) => sum + (row.central ? row.count : 0n), 0n);
    const weightedCount = rows.reduce((sum, row) => sum + BigInt(row.n) * row.count, 0n);
    const secondMomentCount = rows.reduce((sum, row) => sum + BigInt(row.n) ** 2n * row.count, 0n);
    const varianceNumerator = secondMomentCount * total - weightedCount ** 2n;
    const varianceDenominator = (total * BigInt(N)) ** 2n;
    return { N, preparation, rows, total, bandCount, weightedCount, varianceNumerator, varianceDenominator };
  }

  function fraction(numerator, denominator) {
    if (typeof numerator !== 'bigint' || typeof denominator !== 'bigint' || denominator <= 0n) {
      throw new TypeError('A fração exige inteiros BigInt e denominador positivo.');
    }
    let a = numerator < 0n ? -numerator : numerator;
    let b = denominator;
    while (b !== 0n) [a, b] = [b, a % b];
    return { numerator: numerator / a, denominator: denominator / a };
  }

  return Object.freeze({ distribution, fraction });
});
