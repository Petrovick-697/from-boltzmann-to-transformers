const assert = require('node:assert/strict');
const test = require('node:test');
const { side, size, exact, createRun, flipProbability } = require('../assets/ising-monte-carlo.cjs');

test('Monte Carlo: a enumeração reproduz os momentos da rede periódica e a simetria em campo', () => {
  assert.deepEqual(exact(0, 0), { magnetization: 0, bondMean: 0 });
  const independent = exact(0, 0.3);
  assert.ok(Math.abs(independent.magnetization - Math.tanh(0.3)) < 1e-12);
  assert.ok(Math.abs(independent.bondMean - Math.tanh(0.3) ** 2) < 1e-12);
  assert.ok(Math.abs(exact(0.5, 0).bondMean - 0.877690144) < 1e-9);
  const positive = exact(0.5, 0.1);
  const negative = exact(0.5, -0.1);
  assert.ok(Math.abs(positive.magnetization - 0.855272221) < 1e-9);
  assert.ok(Math.abs(positive.magnetization + negative.magnetization) < 1e-12);
  assert.ok(Math.abs(positive.bondMean - negative.bondMean) < 1e-12);
});

test('Monte Carlo: os núcleos de inversão têm permanência e respeitam balanço detalhado', () => {
  for (const method of ['metropolis', 'gibbs']) {
    assert.equal(flipProbability(0, method), 0.5);
    for (const delta of [-5, -2, -0.1, 0.1, 2, 5]) {
      const forward = flipProbability(delta, method);
      const reverse = flipProbability(-delta, method);
      assert.ok(forward > 0 && forward < 1);
      assert.ok(Math.abs(forward / reverse - Math.exp(-delta)) < 1e-12);
    }
  }
});

test('Monte Carlo: a trajetória reproduzível inclui cada varredura nas médias', () => {
  for (const method of ['metropolis', 'gibbs']) {
    const run = createRun(0.25, 0.1, method);
    const repeat = createRun(0.25, 0.1, method);
    assert.equal(run.snapshot().magnetization, null);
    assert.ok(run.snapshot().spins.every(spin => spin === 1));
    let mSum = 0;
    let cSum = 0;
    for (let sweep = 1; sweep <= 64; sweep += 1) {
      const reading = run.sweep();
      assert.deepEqual(reading, repeat.sweep());
      assert.equal(reading.sweeps, sweep);
      const spins = reading.spins;
      mSum += spins.reduce((sum, spin) => sum + spin, 0);
      for (let row = 0; row < side; row += 1) {
        for (let column = 0; column < side; column += 1) {
          const spin = spins[row * side + column];
          cSum += spin * spins[row * side + (column + 1) % side];
          cSum += spin * spins[((row + 1) % side) * side + column];
        }
      }
      assert.equal(reading.magnetization, mSum / (size * sweep));
      assert.equal(reading.bondMean, cSum / (2 * size * sweep));
    }
    for (let sweep = 64; sweep < 8192; sweep += 1) run.sweep();
    const estimate = run.snapshot();
    const reference = exact(0.25, 0.1);
    assert.ok(Math.abs(estimate.magnetization - reference.magnetization) < 0.04);
    assert.ok(Math.abs(estimate.bondMean - reference.bondMean) < 0.02);
  }
});
