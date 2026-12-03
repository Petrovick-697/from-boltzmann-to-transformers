const assert = require('node:assert/strict');
const test = require('node:test');
const { chainMagnetization, meanFieldMagnetization } = require('../assets/ising.cjs');

function ringMean(size, coupling, field) {
  let partition = 0;
  let firstMoment = 0;
  for (let mask = 0; mask < 2 ** size; mask += 1) {
    let totalSpin = 0;
    let adjacentProducts = 0;
    for (let site = 0; site < size; site += 1) {
      const spin = 2 * ((mask >> site) & 1) - 1;
      const neighbour = 2 * ((mask >> ((site + 1) % size)) & 1) - 1;
      totalSpin += spin;
      adjacentProducts += spin * neighbour;
    }
    const weight = Math.exp(coupling * adjacentProducts + field * totalSpin);
    partition += weight;
    firstMoment += totalSpin * weight;
  }
  return firstMoment / (size * partition);
}

test('Ising: magnetização da cadeia concorda com a enumeração e com o caso desacoplado', () => {
  for (const field of [0, 0.03, 0.24, 1]) {
    assert.ok(Math.abs(chainMagnetization(0, field) - Math.tanh(field)) < 1e-14);
    for (const coupling of [0.15, 0.4]) {
      assert.ok(Math.abs(chainMagnetization(coupling, field) - ringMean(14, coupling, field)) < 5e-6);
    }
  }
  const smallField = 1e-6;
  const slope = chainMagnetization(1.2, smallField) / smallField;
  assert.ok(Math.abs(slope - Math.exp(2.4)) < 1e-8);
});

test('Ising: campo médio seleciona o mínimo positivo e preserva o limiar da aproximação', () => {
  for (const coupling of [0, 0.25, 0.5]) assert.equal(meanFieldMagnetization(coupling, 0), 0);
  assert.ok(Math.abs(meanFieldMagnetization(0.75, 0) - 0.85856) < 1e-6);
  for (const coupling of [0, 0.5, 0.75, 1.2]) {
    for (const field of [0.001, 0.1, 1]) {
      const m = meanFieldMagnetization(coupling, field);
      assert.ok(m > 0 && m < 1);
      assert.ok(Math.abs(m - Math.tanh(2 * coupling * m + field)) < 1e-12);
      assert.ok(1 / (1 - m ** 2) - 2 * coupling > 0);
    }
  }
});
