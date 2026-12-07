const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, maxB, frame } = require('../assets/microcanonical.cjs');

test('microcanônico: a forma relativa tem pico na moda e extremos nulos', () => {
  let lastMode = 0;
  let lastVariance = Infinity;
  for (let n = min; n <= max; n++) {
    const law = frame(n);
    assert.ok(law.mode > lastMode && law.mode < law.mean);
    assert.ok(law.variance > 0 && law.variance < lastVariance);
    assert.equal(law.profile(law.mode), 1);
    assert.equal(law.profile(0), 0);
    assert.equal(law.profile(1), 0);
    assert.ok(law.profile(law.mode - 0.02) < 1);
    assert.ok(law.profile(law.mode + 0.02) < 1);
    lastMode = law.mode;
    lastVariance = law.variance;
  }
});

test('microcanônico: os momentos conferem com integração independente da densidade', () => {
  for (const [particlesA, particlesB] of [[1, 1], [1, 3], [3, 1], [2, 6], [8, 24], [max, 1], [1, maxB], [max, maxB]]) {
    const law = frame(particlesA, particlesB);
    const intervals = 2048;
    let integral = 0;
    let first = 0;
    let second = 0;
    // x = sen²(theta) regulariza o integrando nas duas extremidades.
    for (let i = 1; i < intervals; i++) {
      const theta = (Math.PI / 2) * i / intervals;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);
      const x = sin ** 2;
      const value = sin ** (3 * particlesA - 2) * cos ** (3 * particlesB - 2) * 2 * sin * cos;
      const weighted = value * (i % 2 ? 4 : 2);
      integral += weighted;
      first += x * weighted;
      second += x ** 2 * weighted;
    }
    assert.ok(integral > 0);
    assert.ok(Math.abs(first / integral - law.mean) < 1e-10);
    assert.ok(Math.abs(second / integral - (first / integral) ** 2 - law.variance) < 1e-10);
  }
});

test('microcanônico: a assimetria desloca a moda e a faixa de dispersão cabe no suporte', () => {
  for (let particlesA = min; particlesA <= max; particlesA++) {
    for (let particlesB = min; particlesB <= maxB; particlesB++) {
      const { mean, mode, variance, profile } = frame(particlesA, particlesB);
      const standardDeviation = Math.sqrt(variance);
      assert.equal(Math.sign(mode - mean), Math.sign(particlesA - particlesB));
      assert.ok(standardDeviation > 0);
      assert.ok(mean - standardDeviation > 0 && mean + standardDeviation < 1);
      assert.equal(profile(mode), 1);
    }
  }
  const first = frame(1, 3);
  const reversed = frame(3, 1);
  assert.equal(first.mode, 1 / 8);
  assert.equal(reversed.mode, 7 / 8);
  assert.equal(first.variance, reversed.variance);
  assert.equal(frame(8, 24).mean, first.mean);
  assert.ok(frame(8, 24).variance < first.variance);
});

test('microcanônico: as entradas fora do modelo são rejeitadas', () => {
  for (const n of [min - 1, max + 1, 1.5, NaN]) assert.throws(() => frame(n), RangeError);
  for (const n of [min - 1, maxB + 1, 1.5, NaN, null]) assert.throws(() => frame(min, n), RangeError);
  for (const x of [-1, 2, NaN, '0.2']) assert.throws(() => frame(min).profile(x), RangeError);
});
