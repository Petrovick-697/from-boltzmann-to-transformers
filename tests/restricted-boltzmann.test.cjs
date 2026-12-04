const assert = require('node:assert/strict');
const { test } = require('node:test');
const { twoSpinExample } = require('../assets/restricted-boltzmann.cjs');

const signs = [-1, 1];

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' ≠ ' + expected);
}

function transitions(u) {
  const conditional = (value, fixed) => {
    const normalizer = signs.reduce((sum, sign) => sum + Math.exp(u * sign * fixed), 0);
    return Math.exp(u * value * fixed) / normalizer;
  };
  return signs.map(from => signs.map(to => signs.reduce((sum, hidden) =>
    sum + conditional(hidden, from) * conditional(to, hidden), 0)));
}

test('RBM: a frequência e a atualização média coincidem com a cadeia enumerada', () => {
  for (const a of [0, 0.25, 0.5, 0.75, 1]) {
    for (const r of [-0.95, -0.5, 0, 0.6, 0.9, 0.99]) {
      const kernel = transitions(Math.atanh(r));
      let frequency = a;
      for (let k = 0; k <= 50; k += 1) {
        const exact = twoSpinExample(a, r, k);
        near(exact.positiveFrequency, frequency);
        near(exact.contrastiveGradient, 2 * (a - frequency));
        near(exact.sameSign, kernel[1][1]);
        near(exact.sameSign, kernel[0][0]);
        frequency = (1 - frequency) * kernel[0][1] + frequency * kernel[1][1];
      }
    }
  }
});

test('RBM: o gradiente exato no campo coincide com a verossimilhança enumerada', () => {
  const a = 0.75;
  for (const r of [0, 0.6, 0.9, 0.99]) {
    const u = Math.atanh(r);
    function logLikelihood(field) {
      const masses = signs.map(visible => signs.reduce((sum, hidden) =>
        sum + Math.exp(field * visible + u * visible * hidden), 0));
      const partition = masses[0] + masses[1];
      return (1 - a) * Math.log(masses[0] / partition) + a * Math.log(masses[1] / partition);
    }
    const delta = 1e-5;
    near(twoSpinExample(a, r, 1).exactGradient,
      (logLikelihood(delta) - logLikelihood(-delta)) / (2 * delta), 1e-8);
  }
});

test('RBM: reconstrução melhor pode diminuir a atualização de CD com um passo', () => {
  const reference = twoSpinExample(0.75, 0.9, 1);
  const strong = twoSpinExample(0.75, 0.99, 1);
  near(reference.positiveFrequency, 0.7025);
  near(reference.contrastiveGradient, 0.095);
  assert.ok(strong.sameSign > reference.sameSign);
  assert.ok(strong.contrastiveGradient < reference.contrastiveGradient);
  near(strong.exactGradient, reference.exactGradient);
  near(twoSpinExample(0.75, 0, 1).contrastiveGradient, 0.5);
});
