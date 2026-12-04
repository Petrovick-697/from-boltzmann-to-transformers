const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../assets/boltzmann-machine.cjs');

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' ≠ ' + expected);
}

function enumerate(a, u) {
  let partition = 0;
  let alignedWeight = 0;
  let modelMoment = 0;
  let dataMoment = 0;
  let dataLogWeight = 0;
  for (const first of [-1, 1]) {
    for (const second of [-1, 1]) {
      const aligned = first === second;
      const frequency = (aligned ? a : 1 - a) / 2;
      let visibleWeight = 0;
      let hiddenMoment = 0;
      for (const hidden of [-1, 1]) {
        const statistic = hidden * (first + second);
        const weight = Math.exp(u * statistic);
        visibleWeight += weight;
        hiddenMoment += weight * statistic;
      }
      partition += visibleWeight;
      if (aligned) alignedWeight += visibleWeight;
      modelMoment += hiddenMoment;
      dataMoment += frequency * hiddenMoment / visibleWeight;
      dataLogWeight += frequency * Math.log(visibleWeight);
    }
  }
  return {
    alignment: alignedWeight / partition,
    positive: dataMoment,
    negative: modelMoment / partition,
    logLikelihood: dataLogWeight - Math.log(partition),
  };
}

test('máquina de Boltzmann: os resultados fechados coincidem com a soma dos oito estados', () => {
  for (const a of [0, 0.25, 0.5, 0.75, 1]) {
    for (const r of [-0.9, -0.5, 0, 0.5, 0.9]) {
      const u = Math.atanh(r);
      const explicit = enumerate(a, u);
      const exact = model.exact(a, r);
      near(exact.alignment, explicit.alignment);
      near(exact.positive, explicit.positive);
      near(exact.negative, explicit.negative);
      near(model.relativeLogLikelihood(a, r), explicit.logLikelihood + Math.log(4));
      const step = 1e-5;
      const difference = enumerate(a, u + step).logLikelihood - enumerate(a, u - step).logLikelihood;
      near(exact.gradient, difference / (2 * step), 1e-9);
    }
  }
});

test('máquina de Boltzmann: pesos simétricos dão dois máximos e um mínimo estacionário', () => {
  const a = 3 / 4;
  const optimum = Math.sqrt(2 * a - 1);
  const origin = model.exact(a, 0);
  const atHalf = model.exact(a, 1 / 2);
  near(origin.alignment, 1 / 2);
  near(origin.gradient, 0);
  near(atHalf.alignment, 5 / 8);
  near(atHalf.positive, 6 / 5);
  near(atHalf.negative, 1);
  near(atHalf.gradient, 1 / 5);
  for (const r of [-optimum, optimum]) {
    near(model.exact(a, r).alignment, a);
    near(model.exact(a, r).gradient, 0);
  }
  assert.ok(model.relativeLogLikelihood(a, optimum) > model.relativeLogLikelihood(a, 0));
  assert.ok(model.relativeLogLikelihood(a, 0.01) > model.relativeLogLikelihood(a, 0));
});

test('máquina de Boltzmann: o sorteio inclui um estado por atualização de um sítio', () => {
  const draws = [0.9, 0.9, 0.1, 0.85, 0.4, 0.85];
  let index = 0;
  const estimate = model.estimateFreeMoment(0.6, 3, () => draws[index++]);
  // O oculto permanece positivo, depois cada visível vira negativo.
  assert.equal(estimate, (2 + 0 - 2) / 3);
  assert.equal(index, draws.length);
});
