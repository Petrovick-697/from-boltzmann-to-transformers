/* Modelo finito exato, sem DOM ou amostragem. a = priorStep/8. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PreparationBayes = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function rational(numerator, denominator) {
    if (typeof numerator !== 'bigint' || typeof denominator !== 'bigint' || numerator < 0n || denominator <= 0n) {
      throw new TypeError('Probabilidades exigem inteiros não negativos e denominador positivo.');
    }
    let a = numerator;
    let b = denominator;
    while (b !== 0n) [a, b] = [b, a % b];
    return Object.freeze({ numerator: numerator / a, denominator: denominator / a });
  }

  function prepare(priorStep, observed) {
    if (!Number.isInteger(priorStep) || priorStep < 0 || priorStep > 8) throw new RangeError('O passo do peso anterior deve estar entre 0 e 8.');
    if (!Number.isInteger(observed) || observed < 0 || observed > 4) throw new RangeError('A contagem deve estar entre 0 e 4.');
    const step = BigInt(priorStep);
    const multiplicities = [1n, 4n, 6n, 4n, 1n];
    const independent = multiplicities.map(count => (8n - step) * count);
    const shared = multiplicities.map((_, n) => n === 0 || n === 4 ? 8n * step : 0n);
    const marginal = independent.map((count, n) => count + shared[n]);
    const normalizer = marginal[observed];
    const hypotheses = [
      { id: 'I', prior: rational(8n - step, 8n), likelihood: rational(multiplicities[observed], 16n), weight: independent[observed] },
      { id: 'C', prior: rational(step, 8n), likelihood: rational(observed === 0 || observed === 4 ? 1n : 0n, 2n), weight: shared[observed] },
    ].map(hypothesis => Object.freeze({
      id: hypothesis.id, prior: hypothesis.prior, likelihood: hypothesis.likelihood,
      joint: rational(hypothesis.weight, 128n),
      posterior: normalizer === 0n ? null : rational(hypothesis.weight, normalizer),
    }));
    return Object.freeze({
      priorStep, observed, total: 128n, normalizer,
      independent: Object.freeze(independent), shared: Object.freeze(shared), marginal: Object.freeze(marginal),
      observation: rational(normalizer, 128n), hypotheses: Object.freeze(hypotheses),
    });
  }

  return Object.freeze({ prepare, rational });
});
