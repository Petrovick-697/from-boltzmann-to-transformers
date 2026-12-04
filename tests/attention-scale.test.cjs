const assert = require('node:assert/strict');
const { test } = require('node:test');
const { profile } = require('../assets/attention-scale.cjs');

function enumerate(dimension) {
  const count = 2 ** dimension;
  const dots = Array.from({ length: count }, (_, key) => {
    let dot = 0;
    for (let i = 0; i < dimension; i += 1) {
      const querySign = i % 2 === 0 ? 1 : -1;
      dot += querySign * ((key >> i) & 1 ? 1 : -1);
    }
    return dot;
  });
  const scaledFactor = 1 / Math.sqrt(dimension);
  let unscaled = 0;
  let scaled = 0;
  let secondMoment = 0;
  for (const first of dots) {
    for (const second of dots) {
      const gap = Math.abs(first - second);
      if (1 / (1 + Math.exp(-gap)) >= 0.99) unscaled += 1;
      if (1 / (1 + Math.exp(-scaledFactor * gap)) >= 0.99) scaled += 1;
      secondMoment += gap * gap;
    }
  }
  return {
    unscaled: unscaled / count ** 2,
    scaled: scaled / count ** 2,
    unscaledVariance: secondMoment / count ** 2,
    scaledVariance: secondMoment / (dimension * count ** 2),
  };
}

test('escala da atenção: a distribuição coincide com a enumeração de pares de chaves', () => {
  for (let dimension = 1; dimension <= 6; dimension += 1) {
    assert.deepEqual(profile(dimension), enumerate(dimension));
  }
});

test('escala da atenção: as probabilidades reproduzem os valores do capítulo', () => {
  const four = profile(4);
  assert.equal(four.unscaled, 9 / 128);
  assert.equal(four.scaled, 0);
  for (const [dimension, unscaled, scaled] of [
    [16, 0.37708558747544885, 0.0005350527353584766],
    [64, 0.6587012845406396, 0.0009959968742712603],
  ]) {
    const result = profile(dimension);
    assert.ok(Math.abs(result.unscaled - unscaled) < 1e-14);
    assert.ok(Math.abs(result.scaled - scaled) < 1e-14);
  }
  assert.throws(() => profile(0), RangeError);
  assert.throws(() => profile(129), RangeError);
  assert.throws(() => profile(7.5), RangeError);
});
