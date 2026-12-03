const assert = require('node:assert/strict');
const test = require('node:test');
const { sampleSize, maxExponent, fit } = require('../assets/learning.cjs');

test('aprendizagem: as alturas relativas coincidem com as razões diretas de potências', () => {
  for (let k = 0; k <= sampleSize; k += 1) {
    for (const r of [0, 2, maxExponent]) {
      const { likelihood, posterior } = fit(k, r);
      for (const [curve, positive, negative] of [
        [likelihood, k, sampleSize - k],
        [posterior, k + r, sampleSize - k + r],
      ]) {
        assert.equal(curve.peak, positive / (positive + negative));
        const weight = theta => theta ** positive * (1 - theta) ** negative;
        assert.equal(curve.relativeHeight(curve.peak), 1);
        for (const theta of [0, 0.01, 0.35, 0.6, 0.99, 1]) {
          assert.ok(Math.abs(curve.relativeHeight(theta) - weight(theta) / weight(curve.peak)) < 1e-12);
        }
      }
    }
  }
});

test('aprendizagem: a regularização pode reduzir ou aumentar o risco populacional', () => {
  const displaced = fit(8, 2);
  assert.ok(displaced.posterior.risk < displaced.likelihood.risk);
  assert.ok(Math.abs(displaced.posterior.risk - 0.702988529370875) < 1e-12);
  const calibrated = fit(6, 2);
  assert.ok(calibrated.posterior.risk > calibrated.likelihood.risk);
  for (const k of [0, sampleSize]) {
    assert.equal(fit(k, 0).posterior.risk, Infinity);
    assert.equal(fit(k, 2).likelihood.risk, Infinity);
    assert.ok(Number.isFinite(fit(k, 2).posterior.risk));
  }
  assert.throws(() => fit(sampleSize + 1, 1), RangeError);
  assert.throws(() => fit(8, maxExponent + 1), RangeError);
});
