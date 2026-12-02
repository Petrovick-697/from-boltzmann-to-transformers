/* Lei finita de ocupações e condicionamento da primeira partícula.
 * Contagens inteiras exatas; nenhum DOM, amostragem ou ajuste numérico. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PreparationFluctuations = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function rational(numerator, denominator) {
    if (typeof numerator !== 'bigint' || typeof denominator !== 'bigint'
        || numerator < 0n || denominator <= 0n) {
      throw new TypeError('São necessários inteiros não negativos e denominador positivo.');
    }
    let a = numerator;
    let b = denominator;
    while (b !== 0n) [a, b] = [b, a % b];
    return Object.freeze({ numerator: numerator / a, denominator: denominator / a });
  }

  function binomialRow(N) {
    const row = [1n];
    for (let k = 0; k < N; k++) row.push(row[k] * BigInt(N - k) / BigInt(k + 1));
    return row;
  }

  function distribution(weights) {
    const total = weights.reduce((sum, weight) => sum + weight, 0n);
    let first = 0n;
    let second = 0n;
    weights.forEach((weight, k) => {
      first += BigInt(k) * weight;
      second += BigInt(k) ** 2n * weight;
    });
    const varianceNumerator = second * total - first ** 2n;
    return Object.freeze({
      weights: Object.freeze(weights), total, first, second,
      probabilities: Object.freeze(weights.map(weight => rational(weight, total))),
      mean: rational(first, total), secondMoment: rational(second, total),
      variance: rational(varianceNumerator, total ** 2n),
    });
  }

  function prepare(N, priorStep) {
    if (!Number.isInteger(N) || N < 2 || N > 64) throw new RangeError('N deve ser inteiro entre 2 e 64.');
    if (!Number.isInteger(priorStep) || priorStep < 0 || priorStep > 8) throw new RangeError('O peso deve estar em passos inteiros entre 0 e 8.');
    const step = BigInt(priorStep);
    const endpoint = step * 2n ** BigInt(N - 1);
    const before = distribution(binomialRow(N).map((count, k) =>
      (8n - step) * count + (k === 0 || k === N ? endpoint : 0n)));
    const remaining = binomialRow(N - 1);
    const conditioned = Object.freeze([0, 1].map(b => distribution(
      Array.from({ length: N + 1 }, (_, k) =>
        (8n - step) * (remaining[k - b] || 0n) + (k === N * b ? endpoint : 0n))
    )));
    // Cada classe tem massa 1/2. Calcular a decomposição pelos dois
    // momentos condicionais, sem inserir a fórmula fechada da exposição.
    const [firstRight, firstLeft] = conditioned;
    const denominator = firstRight.total ** 2n;
    const withinNumerator = firstRight.second * firstRight.total - firstRight.first ** 2n
      + firstLeft.second * firstLeft.total - firstLeft.first ** 2n;
    return Object.freeze({
      N, priorStep, prior: rational(step, 8n), before, conditioned,
      observationProbability: rational(firstRight.total, before.total),
      covariance: rational(step, 32n),
      varianceFraction: rational(before.variance.numerator, before.variance.denominator * BigInt(N) ** 2n),
      within: rational(withinNumerator, 2n * denominator),
      between: rational((firstLeft.first - firstRight.first) ** 2n, 4n * denominator),
    });
  }

  return Object.freeze({ prepare, rational });
});
