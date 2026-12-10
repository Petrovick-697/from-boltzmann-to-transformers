const assert = require('node:assert/strict');
const { test } = require('node:test');
const { min, max, step, frame } = require('../assets/canonical.cjs');

test('canônico: o corte da contagem e os pesos racionais conferem nos primeiros reservatórios', () => {
  assert.deepEqual(frame(2).finite, [4 / 5, 1 / 5, 0]);
  const exactWeights = [3125, 1024, 243];
  const exactTotal = exactWeights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, weight] of exactWeights.entries()) {
    assert.ok(Math.abs(frame(4).finite[index] - weight / exactTotal) < 1e-14);
  }
  for (const particles of [0, 3, max + step, NaN]) {
    assert.throws(() => frame(particles), RangeError);
  }
});

test('canônico: os pesos relativos respeitam o sinal e a cota do resto de Taylor', () => {
  for (let particles = min; particles <= max; particles += step) {
    const { capacity, finite, limit, quadratic } = frame(particles);
    for (const law of [finite, limit, quadratic]) {
      assert.ok(law.every(weight => weight >= 0));
      assert.ok(Math.abs(law.reduce((sum, weight) => sum + weight, 0) - 1) < 1e-14);
    }
    for (const level of [1, 2]) {
      if (level >= capacity) continue;
      const logWeight = Math.log(finite[level] / finite[0]);
      const quadraticLogWeight = Math.log(quadratic[level] / quadratic[0]);
      assert.ok(Math.abs(quadraticLogWeight + level + level ** 2 / (2 * capacity)) < 1e-14);
      const remainder = quadraticLogWeight - logWeight;
      const bound = level ** 3 / (3 * capacity ** 2 * (1 - level / capacity));
      assert.ok(remainder >= 0 && remainder <= bound);
    }
  }
  for (const n of [min, max]) {
    const { limit } = frame(n);
    assert.ok(Math.abs(Math.log(limit[2] / limit[0]) + 2) < 1e-14);
  }
  const large = frame(max);
  assert.ok(large.limit.every((weight, i) => Math.abs(weight - large.finite[i]) < 0.003));
});

test('canônico: o erro em variação total confere com a enumeração dos eventos', () => {
  for (let particles = min; particles <= max; particles += step) {
    const state = frame(particles);
    for (const method of ['limit', 'quadratic']) {
      const differences = state.finite.map((p, j) => p - state[method][j]);
      const eventErrors = Array.from({ length: 8 }, (_, event) =>
        Math.abs(differences.reduce((sum, value, j) => (event & (1 << j)) ? sum + value : sum, 0))
      );
      assert.ok(Math.abs(Math.max(...eventErrors) - state.distances[method]) < 1e-14);
    }
    assert.ok(state.distances.quadratic < state.distances.limit);
  }
  const edge = frame(min);
  assert.equal(edge.finite[2], 0);
  assert.ok(edge.quadratic[2] > 0);
  assert.ok(edge.distances.quadratic >= edge.quadratic[2]);
});
