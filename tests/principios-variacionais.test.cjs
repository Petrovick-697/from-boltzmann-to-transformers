const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, step, frame } = require('../assets/gibbs-inference.cjs');
const { frame: reservoir } = require('../assets/canonical.cjs');

test('Jaynes: o menor reservatório dá a raiz e os pesos da comparação exata', () => {
  const { physical, inferred, mean } = frame(min);
  const ratio = (Math.sqrt(13) - 2) / 9;
  assert.deepEqual(physical, [4 / 5, 1 / 5, 0]);
  assert.equal(mean, 1 / 5);
  assert.ok(Math.abs(inferred[1] / inferred[0] - ratio) < 1e-14);
  assert.ok(inferred[2] > 0);
  assert.throws(() => frame(min + 1), RangeError);
});

test('Jaynes: a média é preservada e o ganho de entropia é a divergência relativa', () => {
  const entropy = weights => -weights.reduce((sum, p) => p === 0 ? sum : sum + p * Math.log(p), 0);
  for (let particles = min; particles <= max; particles += step) {
    const { physical, inferred, mean, entropyGap } = frame(particles);
    assert.deepEqual(physical, reservoir(particles).finite);
    assert.ok(inferred.every(p => p > 0));
    assert.ok(Math.abs(inferred.reduce((sum, p) => sum + p, 0) - 1) < 1e-14);
    assert.ok(Math.abs(inferred[1] + 2 * inferred[2] - mean) < 1e-14);
    assert.ok(Math.abs(inferred[1] ** 2 - inferred[0] * inferred[2]) < 1e-14);
    assert.ok(entropyGap > 0);
    assert.ok(Math.abs(entropyGap - entropy(inferred) + entropy(physical)) < 1e-14);
  }
  assert.ok(frame(max).entropyGap < frame(min).entropyGap / 100);
});

test('Jaynes: fixar o suporte elimina o efeito do corte e conserva o efeito da curvatura', () => {
  const twoParticles = frame(min, true);
  assert.deepEqual(twoParticles.inferred, twoParticles.physical);
  assert.equal(twoParticles.entropyGap, 0);
  assert.equal(twoParticles.physicalRatio, 0);
  assert.equal(twoParticles.inferredRatio, 0);
  assert.equal(frame(min).inferredRatio, 1);

  for (let particles = min + step; particles <= max; particles += step) {
    const restricted = frame(particles, true);
    const unrestricted = frame(particles);
    const a = 3 * particles / 2 - 1;
    const ratio = (a * (a - 2) / (a - 1) ** 2) ** a;
    assert.deepEqual(restricted, unrestricted);
    assert.ok(Math.abs(restricted.physicalRatio - ratio) < 1e-13);
    assert.ok(restricted.physicalRatio > 0 && restricted.physicalRatio < 1);
    assert.equal(restricted.inferredRatio, 1);
    assert.ok(restricted.entropyGap > 0);
  }
});
