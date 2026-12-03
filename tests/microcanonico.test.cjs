const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, frame } = require('../assets/microcanonical.cjs');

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
  for (const n of [min, 2, 8, max]) {
    const law = frame(n);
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
      const value = sin ** (3 * n - 2) * cos ** (9 * n - 2) * 2 * sin * cos;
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

test('microcanônico: as entradas fora do modelo são rejeitadas', () => {
  for (const n of [min - 1, max + 1, 1.5, NaN]) assert.throws(() => frame(n), RangeError);
  for (const x of [-1, 2, NaN, '0.2']) assert.throws(() => frame(min).profile(x), RangeError);
});
