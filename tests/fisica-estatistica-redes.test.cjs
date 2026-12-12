const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../assets/neural-tangent.cjs');

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' difere de ' + expected);
}

function output(neurons, input) {
  return neurons.reduce((total, [a, u, v]) =>
    total + a * Math.sin(u * input[0] + v * input[1]), 0) / Math.sqrt(neurons.length);
}

test('NTK: as entradas do kernel limite seguem das covariâncias gaussianas', () => {
  for (const [i, x] of model.inputs.entries()) {
    for (const [j, z] of model.inputs.entries()) {
      const a = Math.exp(-((x[0] - z[0]) ** 2 + (x[1] - z[1]) ** 2) / 2);
      const b = Math.exp(-((x[0] + z[0]) ** 2 + (x[1] + z[1]) ** 2) / 2);
      const inner = x[0] * z[0] + x[1] * z[1];
      close(model.limitKernel[i][j], ((1 + inner) * a + (inner - 1) * b) / 2);
    }
  }
  assert.ok(1 - model.limitKernel[0][1] > 0);
});

test('NTK: diferenças centrais conferem a matriz de Gram e o primeiro passo do treino', () => {
  const width = 8;
  const seed = 30;
  const theta = model.initialize(width, seed);
  const run = model.trajectory(width, seed);
  const initial = model.inputs.map(input => output(theta, input));
  const delta = 1e-5;
  const jacobian = model.inputs.map(input => theta.flatMap(row => row.map((value, j) => {
    row[j] = value + delta;
    const plus = output(theta, input);
    row[j] = value - delta;
    const minus = output(theta, input);
    row[j] = value;
    return (plus - minus) / (2 * delta);
  })));
  for (const [i, first] of jacobian.entries()) {
    for (const [j, second] of jacobian.entries()) {
      const gram = first.reduce((sum, derivative, k) => sum + derivative * second[k], 0);
      close(run.initialKernel[i][j], gram, 3e-10);
    }
  }
  const residual = initial.map((value, i) => value - model.targets[i]);
  const next = theta.map((row, i) => row.map((value, j) => {
    const p = i * row.length + j;
    return value - model.settings.rate * (jacobian[0][p] * residual[0] + jacobian[1][p] * residual[1]);
  }));
  for (const [i, input] of model.inputs.entries()) close(run.frames[1].output[i], output(next, input), 1e-10);
});

test('NTK: a rede linearizada evolui pelos dois modos espectrais do kernel inicial', () => {
  const run = model.trajectory(32, 30);
  const [[a, b], [, d]] = run.initialKernel;
  const gap = Math.hypot(a - d, 2 * b);
  const lo = (a + d - gap) / 2;
  const hi = (a + d + gap) / 2;
  const residual = run.frames[0].output.map((value, i) => value - model.targets[i]);
  const fast = run.initialKernel.map((row, i) =>
    (row[0] * residual[0] + row[1] * residual[1] - lo * residual[i]) / gap
  );
  for (const [step, frame] of run.frames.entries()) {
    for (const [i, value] of frame.linear.entries()) {
      const slow = residual[i] - fast[i];
      const expected = model.targets[i] + fast[i] * (1 - model.settings.rate * hi) ** step
        + slow * (1 - model.settings.rate * lo) ** step;
      close(value, expected);
    }
  }
});

test('NTK: a tabela e as doze trajetórias da bancada usam o mesmo cálculo', () => {
  const rows = [
    [8, 0.24014, 0.20773, 0.07497],
    [32, 0.13422, 0.12138, 0.06429],
    [128, 0.15136, 0.03136, 0.01352],
    [512, 0.04093, 0.00735, 0.00249],
  ];
  for (const [width, dInitial, drift, predictionGap] of rows) {
    for (const seed of model.settings.seeds) {
      const { initialError, frames } = model.trajectory(width, seed);
      assert.equal(frames.length, model.settings.steps + 1);
      assert.equal(frames[0].drift, 0);
      assert.equal(frames[0].gap, 0);
      assert.equal(frames[0].loss, frames[0].linearLoss);
      for (let k = 1; k < frames.length; k++) {
        assert.ok(frames[k].loss <= frames[k - 1].loss);
        assert.ok(frames[k].linearLoss <= frames[k - 1].linearLoss);
      }
      if (seed === 30) {
        close(initialError, dInitial, 5e-6);
        close(frames[80].drift, drift, 5e-6);
        close(frames[80].gap, predictionGap, 5e-6);
      }
    }
  }
  assert.throws(() => model.trajectory(7, 30), RangeError);
  assert.throws(() => model.trajectory(32, -1), RangeError);
  assert.deepEqual(model.initialize(8, 7), model.initialize(8, 7));
});
