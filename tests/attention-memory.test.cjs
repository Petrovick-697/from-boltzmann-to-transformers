const assert = require('node:assert/strict');
const { test } = require('node:test');
const { retrieve, pair, trajectory, referenceEnergy } = require('../assets/attention-memory.cjs');

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' ≠ ' + expected);
}

test('atenção: uma consulta bidimensional devolve valores tridimensionais com pesos conhecidos', () => {
  const query = [Math.log(2), Math.log(3)];
  const keys = [[0, 0], [1, 0], [0, 1]];
  const values = [[1, 0, 2], [0, 2, 4], [2, 1, -2]];
  const result = retrieve(query, keys, values);
  result.weights.forEach((weight, index) => close(weight, [1 / 6, 1 / 3, 1 / 2][index]));
  result.output.forEach((value, index) => close(value, [7 / 6, 7 / 6, 2 / 3][index]));
  const shifted = retrieve(query, keys.map(key => key.map(x => x + 1000)), values);
  shifted.weights.forEach((weight, index) => close(weight, result.weights[index]));
  assert.throws(() => retrieve([1, 2], [[1]], [[1]]), RangeError);
  assert.throws(() => retrieve([1], [[1]], [[1]], 0), RangeError);
  assert.throws(() => retrieve([Infinity], [[1]], [[1]]), RangeError);
  // O comparador deve rejeitar uma troca deliberada dos dois primeiros pesos.
  assert.throws(() => close(result.weights[0], 1 / 3), assert.AssertionError);
});

test('atenção: a escolha dos valores muda a leitura e conserva a distribuição nos índices', () => {
  for (const beta of [0.5, 1, 2, 3]) {
    for (const key of [0.5, 1, 2]) {
      for (const query of [-1, -0.25, 0, 0.25, 1]) {
        const minus = Math.exp(-beta * key * query);
        const plus = Math.exp(beta * key * query);
        const expected = plus / (minus + plus);
        const tied = pair(beta, key, key, 0, query);
        const swapped = pair(beta, key, -key, 0, query);
        close(tied.weights[1], expected);
        close(tied.output[0], key * (plus - minus) / (plus + minus));
        close(swapped.output[0], -tied.output[0]);
        assert.deepEqual(tied.weights, swapped.weights);
        close(pair(beta, key, 0, 2, query).output[0], 2);
      }
    }
  }
  close(pair(3, 2, 1, 0, 500).output[0], 1);
  close(referenceEnergy(3, 2, 500), 125000 - 1000 + Math.LN2 / 3, 1e-8);
});

test('atenção: o déficit do objetivo entrópico é a divergência e inclui a fronteira', () => {
  const scores = [-0.7, 0.2, 1.1];
  const beta = 1.7;
  const weights = retrieve([1], scores.map(score => [score]), [[0], [1], [2]], beta).weights;
  const maximum = Math.log(scores.reduce((sum, score) => sum + Math.exp(beta * score), 0)) / beta;
  for (const p of [[1, 0, 0], [0, 0.5, 0.5], [0.2, 0.3, 0.5], weights]) {
    const entropy = -p.reduce((sum, mass) => sum + (mass ? mass * Math.log(mass) : 0), 0);
    const objective = p.reduce((sum, mass, index) => sum + mass * scores[index], 0) + entropy / beta;
    const divergence = p.reduce((sum, mass, index) =>
      sum + (mass ? mass * Math.log(mass / weights[index]) : 0), 0);
    close(maximum - objective, divergence / beta);
    assert.ok(objective <= maximum + 1e-12);
  }
});

test('atenção: a Jacobiana é uma covariância cruzada e pode ser assimétrica', () => {
  const keys = [[-1, 0], [1, 0]];
  const values = [[0, -1], [0, 1]];
  for (const query of [[0, 0], [0.3, -0.4], [-0.6, 0.2]]) {
    const { weights, output } = retrieve(query, keys, values, 2);
    const meanKey = keys[0].map((_, j) => keys.reduce((sum, key, i) => sum + weights[i] * key[j], 0));
    const delta = 1e-6;
    const jacobian = Array.from({ length: 2 }, () => [0, 0]);
    for (let column = 0; column < 2; column += 1) {
      const left = [...query]; left[column] -= delta;
      const right = [...query]; right[column] += delta;
      const low = retrieve(left, keys, values, 2).output;
      const high = retrieve(right, keys, values, 2).output;
      for (let row = 0; row < 2; row += 1) {
        const covariance = 2 * weights.reduce((sum, mass, i) =>
          sum + mass * (values[i][row] - output[row]) * (keys[i][column] - meanKey[column]), 0);
        jacobian[row][column] = (high[row] - low[row]) / (2 * delta);
        close(jacobian[row][column], covariance, 1e-9);
      }
    }
    assert.ok(jacobian[1][0] > 0.5);
    close(jacobian[0][1], 0);
  }
});

test('atenção: valores trocados produzem alternância e valores constantes podem aumentar a energia', () => {
  const tied = trajectory(2, 1, 1, 0, 0.25, 40);
  const swapped = trajectory(2, 1, -1, 0, 0.25, 40);
  close(tied.at(-1), 0.9575040240772688);
  swapped.forEach((state, step) => close(state, (step % 2 ? -1 : 1) * tied[step]));
  close(swapped.at(-1), -swapped.at(-2));
  const constant = trajectory(2, 1, 0, 2, 0, 2);
  assert.deepEqual(constant, [0, 2, 2]);
  assert.ok(referenceEnergy(2, 1, 2) - referenceEnergy(2, 1, 0) > 0.34);
  for (let step = 1; step < tied.length; step += 1) {
    assert.ok(referenceEnergy(2, 1, tied[step]) <= referenceEnergy(2, 1, tied[step - 1]) + 1e-12);
  }
});
