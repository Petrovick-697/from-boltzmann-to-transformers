const assert = require('node:assert/strict');
const { test } = require('node:test');
const { energy, slope, trajectory, update } = require('../assets/continuous-hopfield.cjs');

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' ≠ ' + expected);
}

function law(beta, x) {
  const masses = [Math.exp(-beta * x), Math.exp(beta * x)];
  const normalizer = masses[0] + masses[1];
  return { probabilities: masses.map(mass => mass / normalizer), normalizer };
}

test('Hopfield contínuo: mapa, energia e Jacobiana coincidem com a enumeração das memórias', () => {
  for (const beta of [0.5, 1, 2, 3]) {
    for (const x of [-1, -0.25, 0, 0.15, 1]) {
      const { probabilities: [minus, plus], normalizer } = law(beta, x);
      const mean = plus - minus;
      close(update(beta, x), mean);
      close(energy(beta, x), x * x / 2 - Math.log(normalizer / 2) / beta);
      close(slope(beta, x), beta * (1 - mean * mean));
      const delta = 1e-6;
      close((energy(beta, x + delta) - energy(beta, x - delta)) / (2 * delta), x - mean, 1e-8);
    }
  }
  close(energy(500, 3), 1.5 + Math.LN2 / 500);
});

test('Hopfield contínuo: a queda da energia decompõe-se no passo quadrático e na divergência', () => {
  for (const beta of [0.5, 1, 2, 3]) {
    const states = trajectory(beta, 0.25, 20);
    for (let index = 1; index < states.length; index += 1) {
      const x = states[index - 1];
      const y = states[index];
      const from = law(beta, x).probabilities;
      const to = law(beta, y).probabilities;
      const divergence = from.reduce((total, mass, sign) => total + mass * Math.log(mass / to[sign]), 0);
      const drop = energy(beta, x) - energy(beta, y);
      assert.ok(drop + 1e-12 >= (y - x) ** 2 / 2);
      close(drop, (y - x) ** 2 / 2 + divergence / beta);
    }
  }
});

test('Hopfield contínuo: a origem é fixa nos dois regimes e o destino depende da pista', () => {
  const hot = trajectory(0.5, 0.25, 30);
  const critical = trajectory(1, 0.25, 512);
  const positive = trajectory(2, 0.25, 30).at(-1);
  const negative = trajectory(2, -0.25, 30).at(-1);
  assert.ok(hot.at(-1) < 1e-9);
  assert.ok(critical.at(-1) > 0 && critical.at(-1) < 0.1);
  assert.ok(positive > 0.95 && positive < 1);
  close(negative, -positive);
  close(update(2, positive), positive);
  assert.deepEqual(trajectory(2, 0, 5), [0, 0, 0, 0, 0, 0]);
  assert.equal(slope(1, 0), 1);
  assert.equal(slope(2, 0), 2);
});
