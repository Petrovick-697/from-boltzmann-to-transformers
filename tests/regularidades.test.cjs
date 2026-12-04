const test = require('node:test');
const assert = require('node:assert/strict');
const {
  prepare, cumulativeAt, normalCdf,
} = require('../assets/regularities.cjs');

function equalsFraction(actual, numerator, denominator) {
  assert.equal(actual.numerator * denominator, numerator * actual.denominator);
}

const numeric = fraction => Number(fraction.numerator) / Number(fraction.denominator);

test('regularidades: enumeração de sequências confere pesos e caudas', () => {
  for (let N = 2; N <= 10; N++) {
    const sequences = Array.from({ length: 2 ** N }, (_, i) =>
      [...i.toString(2)].filter(bit => bit === '1').length);
    for (let step = 0; step <= 8; step++) {
      const shared = BigInt(step * (2 ** (N - 1)));
      const counts = Array(N + 1).fill(0n);
      counts[0] = counts[N] = shared;
      for (const k of sequences) counts[k] += BigInt(8 - step);
      const total = BigInt(sequences.length * 8);
      for (const d of [4, 8, 16]) {
        const law = prepare(N, step, d);
        assert.deepEqual(law.points.map(p => p.weight), counts);
        const lower = Math.floor(N * (0.5 - 1 / d));
        const upper = Math.ceil(N * (0.5 + 1 / d));
        const tails = counts.slice(0, lower + 1).concat(counts.slice(upper));
        equalsFraction(law.toleranceTail, tails.reduce((a, b) => a + b), total);
        const outside = counts.filter((_, k) => Math.abs((2 * k - N) / Math.sqrt(N)) > 4);
        equalsFraction(law.outsideWindow, outside.reduce((a, b) => a + b, 0n), total);
      }
    }
  }
});

test('regularidades: variâncias calculadas da lei conferem a fórmula em todo o domínio', () => {
  for (let N = 2; N <= 256; N++) {
    for (let step = 0; step <= 8; step++) {
      const law = prepare(N, step, 8);
      assert.equal(law.points.at(-1).cumulative, law.total);
      let centeredSecond = 0n;
      for (const { count, weight } of law.points) {
        assert.equal(weight, law.points[N - count].weight);
        centeredSecond += BigInt(2 * count - N) ** 2n * weight;
      }
      equalsFraction(law.varianceFraction, centeredSecond, 4n * BigInt(N) ** 2n * law.total);
      equalsFraction(law.varianceScaled, centeredSecond, BigInt(N) * law.total);
    }
  }
});

test('regularidades: contagem par confere com enumeração independente das sequências', () => {
  for (let N = 3; N <= 10; N++) {
    const counts = Array(N + 1).fill(0n);
    for (let i = 0; i < 2 ** N; i++) {
      const k = [...i.toString(2)].filter(bit => bit === '1').length;
      if (k % 2 === 0) counts[k] += 1n;
    }
    for (const d of [4, 8, 16]) {
      const law = prepare(N, 8, d, 'even-parity');
      assert.deepEqual(law.points.map(point => point.weight), counts);
      const lower = Math.floor(N * (0.5 - 1 / d));
      const upper = Math.ceil(N * (0.5 + 1 / d));
      const tail = counts.slice(0, lower + 1).concat(counts.slice(upper));
      equalsFraction(law.toleranceTail, tail.reduce((a, b) => a + b, 0n), law.total);
      const independent = prepare(N, 0, d).toleranceTail;
      assert.ok(numeric(law.toleranceTail) <= 2 * numeric(independent));
    }
  }
});

test('regularidades: a lei de contagem par conserva a média e a variância', () => {
  for (let N = 3; N <= 256; N++) {
    const law = prepare(N, 0, 4, 'even-parity');
    assert.equal(law.total, 1n << BigInt(N - 1));
    assert.equal(law.points.at(-1).cumulative, law.total);
    let centeredFirst = 0n;
    let centeredSecond = 0n;
    for (const { count, weight } of law.points) {
      const centered = BigInt(2 * count - N);
      centeredFirst += centered * weight;
      centeredSecond += centered ** 2n * weight;
    }
    assert.equal(centeredFirst, 0n);
    equalsFraction(law.varianceFraction, centeredSecond, 4n * BigInt(N) ** 2n * law.total);
    equalsFraction(law.varianceScaled, centeredSecond, BigInt(N) * law.total);
    assert.equal(law.exponential, Math.min(1, 4 * Math.exp(-N / 8)));
    assert.ok(numeric(law.toleranceTail) <= law.exponential + 1e-14);
  }
});

test('regularidades: as duas cotas cobrem as caudas e preservam o piso compartilhado', () => {
  for (const N of [4, 8, 16, 32, 64, 128, 256]) {
    for (const d of [4, 8, 16]) {
      const independent = prepare(N, 0, d).toleranceTail;
      for (let step = 0; step <= 8; step++) {
        const law = prepare(N, step, d);
        const { numerator, denominator } = independent;
        equalsFraction(law.toleranceTail,
          BigInt(step) * denominator + BigInt(8 - step) * numerator, 8n * denominator);
        const tail = law.toleranceTail;
        const upper = law.chebyshev;
        assert.ok(tail.numerator * upper.denominator <= upper.numerator * tail.denominator);
        assert.ok(numeric(tail) <= law.exponential + 1e-14);
        assert.ok(law.exponential >= step / 8 && law.exponential <= 1);
      }
    }
  }
});

test('regularidades: a leitura inclui os limites de eventos fechados', () => {
  const example = prepare(16, 0, 4);
  equalsFraction(example.toleranceTail, 2517n, 32768n);
  equalsFraction(example.chebyshev, 1n, 4n);
  assert.equal(example.exponential, 2 * Math.exp(-2));
  const endpoints = prepare(16, 8, 4);
  equalsFraction(endpoints.outsideWindow, 0n, 1n);
  equalsFraction(cumulativeAt(endpoints, 'scaled', -4), 1n, 2n);
  equalsFraction(cumulativeAt(endpoints, 'scaled', 4), 1n, 1n);
  const outside = prepare(64, 8, 4);
  equalsFraction(outside.outsideWindow, 1n, 1n);
  equalsFraction(cumulativeAt(outside, 'scaled', -4), 1n, 2n);
  equalsFraction(cumulativeAt(outside, 'scaled', 4), 1n, 2n);
  equalsFraction(cumulativeAt(outside, 'fraction', 0), 1n, 2n);
  equalsFraction(cumulativeAt(outside, 'fraction', 1), 1n, 1n);
});

test('regularidades: integração de Simpson comparada à função erro de referência', () => {
  // Referência independente: (1 + erf(x / sqrt(2))) / 2, via libm.
  const values = [
    [-4, 0.00003167124183311998],
    [-2, 0.02275013194817921],
    [-1, 0.15865525393145707],
    [0, 0.5],
    [0.5, 0.6914624612740131],
    [1, 0.8413447460685429],
    [2, 0.9772498680518208],
    [3, 0.9986501019683699],
    [4, 0.9999683287581669],
  ];
  for (const [x, expected] of values) {
    assert.ok(Math.abs(normalCdf(x) - expected) < 2e-9);
  }
  let last = 0;
  for (let i = 0; i <= 128; i++) {
    const cdf = normalCdf(-4 + i / 16);
    assert.ok(cdf > last && cdf < 1);
    last = cdf;
  }
});

test('regularidades: entradas inválidas são recusadas antes da construção', () => {
  for (const N of [1, 257, 2.5, Infinity, '4']) {
    assert.throws(() => prepare(N, 0, 4), RangeError);
  }
  for (const step of [-1, 9, 1.5, NaN, '0']) {
    assert.throws(() => prepare(16, step, 4), RangeError);
  }
  for (const d of [0, 3, 64, '4', null]) {
    assert.throws(() => prepare(16, 0, d), RangeError);
  }
  assert.throws(() => prepare(16, 0, 4, 'invalid'), RangeError);
  assert.throws(() => prepare(2, 0, 4, 'even-parity'), RangeError);
  assert.throws(() => cumulativeAt(prepare(16, 0, 4), 'invalid', 0), RangeError);
  assert.throws(() => normalCdf(4.1), RangeError);
});
