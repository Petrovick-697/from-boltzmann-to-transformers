const assert = require('node:assert/strict');
const { test } = require('node:test');
const { frame, initial, steps } = require('../assets/phase-space.cjs');

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' difere de ' + expected);
}

test('mecânica: os quartos de período têm a orientação e as larguras previstas', () => {
  const centers = [[1, 0], [0, -1], [-1, 0], [0, 1], [1, 0]];
  centers.forEach(([q, p], index) => {
    const state = frame(index * steps / 4);
    close(state.mean[0], q);
    close(state.mean[1], p);
    close(state.state[0], 3 / 2 * q);
    close(state.state[1], 3 / 2 * p);
    close(state.varianceQ, index % 2 === 0 ? 1 / 4 : 1 / 16);
  });
});

test('mecânica: o estado marcado conserva energia e o fluxo desfaz cada rotação', () => {
  for (let index = 0; index <= steps; index++) {
    const { state } = frame(index);
    const { mean: [c, inverseP] } = frame(steps - index);
    const [q, p] = state;
    close(q * q + p * p, 9 / 4);
    // O centro inicial é (1,0), logo o momento do centro inverso dá seno da fase original.
    close(c * q - inverseP * p, 3 / 2);
    close(inverseP * q + c * p, 0);
  }
});

test('mecânica: média e variância coincidem com o transporte de uma lei de mesmo segundo momento', () => {
  const support = [-1, 1].flatMap(qSign => [-1, 1].map(pSign => [
    initial.meanQ + qSign * initial.sigmaQ,
    pSign * initial.sigmaP,
  ]));
  for (let index = 0; index <= steps; index++) {
    const tau = 2 * Math.PI * index / steps;
    const c = Math.cos(tau);
    const s = Math.sin(tau);
    const transported = support.map(([q, p]) => [q * c + p * s, p * c - q * s]);
    const qValues = transported.map(([q]) => q);
    const mean = qValues.reduce((sum, q) => sum + q, 0) / qValues.length;
    const variance = qValues.reduce((sum, q) => sum + (q - mean) ** 2, 0) / qValues.length;
    const pMean = transported.reduce((sum, [, p]) => sum + p, 0) / transported.length;
    const covariance = transported.reduce((sum, [q, p]) =>
      sum + (q - mean) * (p - pMean), 0) / transported.length;
    close(frame(index).mean[0], mean);
    close(frame(index).varianceQ, variance);
    close(frame(index).covarianceQP, covariance);
  }
});

test('mecânica: o modelo rejeita passos que não pertencem a um período', () => {
  for (const step of [-1, steps + 1, 0.5, '6', undefined, NaN]) {
    assert.throws(() => frame(step), RangeError);
  }
});

test('mecânica: a massa à direita coincide com os três eventos iniciais dos quartos de período', () => {
  const atStart = frame(0).rightProbability;
  const atQuarter = frame(steps / 4).rightProbability;
  const atHalf = frame(steps / 2).rightProbability;
  assert.ok(Math.abs(atStart - 0.9772498680518208) < 1e-9);
  close(atQuarter, 1 / 2);
  close(atStart + atHalf, 1);
  close(frame(steps).rightProbability, atStart);
});
