/* Leis exatas para a mistura e a contagem par da caixa. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./occupancy.cjs').fraction);
  } else {
    root.Regularities = factory(root.Occupancy.fraction);
  }
})(globalThis, function (reduceFraction) {
  'use strict';

  const fraction = (numerator, denominator) =>
    Object.freeze(reduceFraction(numerator, denominator));
  const one = fraction(1n, 1n);
  const epsilonDenominators = Object.freeze([4, 8, 16]);
  const scaledLimit = 4;

  function prepare(N, priorStep, epsilonDenominator, preparation = 'mixture') {
    if (!Number.isInteger(N) || N < 2 || N > 256) {
      throw new RangeError('N deve ser inteiro entre 2 e 256.');
    }
    if (preparation !== 'mixture' && preparation !== 'even-parity') {
      throw new RangeError('Preparação desconhecida.');
    }
    const parity = preparation === 'even-parity';
    if (parity && N < 3) {
      throw new RangeError('A comparação por paridade exige pelo menos três partículas.');
    }
    if (!Number.isInteger(priorStep) || priorStep < 0 || priorStep > 8) {
      throw new RangeError('O peso compartilhado deve estar entre 0 e 8 oitavos.');
    }
    if (!epsilonDenominators.includes(epsilonDenominator)) {
      throw new RangeError('A tolerância deve ser 1/4, 1/8 ou 1/16.');
    }
    const size = BigInt(N);
    const step = parity ? 0n : BigInt(priorStep);
    const independentFactor = parity ? 1n : 8n - step;
    const total = parity ? 1n << (size - 1n) : 8n * (1n << size);
    const sharedWeight = step * (1n << (size - 1n));
    const sqrtN = Math.sqrt(N);
    let binomial = 1n;
    let cumulative = 0n;
    let toleranceWeight = 0n;
    let outsideWindowWeight = 0n;
    const points = [];
    for (let k = 0; k <= N; k++) {
      const endpointWeight = k === 0 || k === N ? sharedWeight : 0n;
      const binomialWeight = parity && k % 2 !== 0 ? 0n : independentFactor * binomial;
      const weight = binomialWeight + endpointWeight;
      cumulative += weight;
      const centered = 2 * k - N;
      if (Math.abs(centered) * epsilonDenominator >= 2 * N) toleranceWeight += weight;
      if (centered ** 2 > scaledLimit ** 2 * N) outsideWindowWeight += weight;
      points.push(Object.freeze({
        count: k, fraction: k / N, scaled: centered / sqrtN, weight, cumulative,
      }));
      if (k < N) binomial = binomial * BigInt(N - k) / BigInt(k + 1);
    }
    const varianceNumerator = 8n + step * (size - 1n);
    const varianceFraction = fraction(varianceNumerator, 32n * size);
    const chebyshevNumerator = varianceNumerator * BigInt(epsilonDenominator) ** 2n;
    const chebyshevDenominator = 32n * size;
    const prior = Number(step) / 8;
    const independentBound = 2 * Math.exp(-2 * N / epsilonDenominator ** 2);
    return Object.freeze({
      N, total, points: Object.freeze(points),
      prior: fraction(step, 8n), tolerance: fraction(1n, BigInt(epsilonDenominator)),
      toleranceTail: fraction(toleranceWeight, total),
      outsideWindow: fraction(outsideWindowWeight, total),
      varianceFraction,
      varianceScaled: fraction(varianceNumerator, 8n),
      chebyshev: chebyshevNumerator >= chebyshevDenominator
        ? one : fraction(chebyshevNumerator, chebyshevDenominator),
      exponential: Math.min(1, parity ? 2 * independentBound : prior + (1 - prior) * independentBound),
    });
  }

  function cumulativeAt(result, scale, x) {
    if ((scale !== 'fraction' && scale !== 'scaled') || !Number.isFinite(x)) {
      throw new RangeError('Informe uma escala do gráfico e um limiar real finito.');
    }
    const point = result.points.findLast(point => point[scale] <= x);
    return fraction(point?.cumulative ?? 0n, result.total);
  }

  function normalCdf(x) {
    if (!Number.isFinite(x) || Math.abs(x) > scaledLimit) {
      throw new RangeError('A integração da curva de referência usa a janela [-4, 4].');
    }
    // Simpson composto em [0, |x|]. A outra metade vem da simetria.
    const panels = 128;
    const end = Math.abs(x);
    const step = end / panels;
    let sum = 1 + Math.exp(-(end ** 2) / 2);
    for (let j = 1; j < panels; j++) {
      const t = j * step;
      sum += (j % 2 ? 4 : 2) * Math.exp(-(t ** 2) / 2);
    }
    return 0.5 + Math.sign(x) * sum * step / (3 * Math.sqrt(2 * Math.PI));
  }

  return Object.freeze({ prepare, cumulativeAt, normalCdf, scaledLimit });
});
