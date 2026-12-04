const assert = require('node:assert/strict');
const { test } = require('node:test');
const { example } = require('../assets/dense-memory.cjs');

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' ≠ ' + expected);
}

test('memória densa: as barras coincidem com diferenças diretas de energia', () => {
  const cue = [-1, 1, 1, 1, 1, 1, 1, 1, 1];
  const memories = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [-1, -1, -1, 1, 1, 1, 1, 1, 1],
    [-1, 1, 1, -1, -1, 1, 1, 1, 1],
    [-1, 1, 1, 1, 1, -1, -1, 1, 1],
  ];
  const potentials = new Map([
    ['quadratic', a => a ** 2 / 2],
    ['quartic', a => a ** 4 / 4],
    ['exponential', a => Math.exp(9 * a / 2)],
  ]);
  for (const [name, F] of potentials) {
    const { sites } = example(name);
    for (const [i, actual] of sites.entries()) {
      const plus = cue.with(i, 1);
      const minus = cue.with(i, -1);
      const energy = (state, memory) => -9 * F(state.reduce((sum, sign, j) => sum + sign * memory[j], 0) / 9);
      const fields = memories.map(memory => (energy(minus, memory) - energy(plus, memory)) / 2);
      const total = fields.reduce((sum, field) => sum + field, 0);
      const scale = fields.reduce((sum, field) => sum + Math.abs(field), 0);
      near(actual.field, total / scale);
      actual.contributions.forEach((value, j) => near(value, fields[j] / scale));
      assert.equal(actual.decision, Math.sign(total) || cue[i]);
    }
  }
});

test('memória densa: aumentar a ordem corrige a pista que a energia quadrática preserva', () => {
  const quadratic = example('quadratic');
  const quartic = example('quartic');
  const exponential = example('exponential');
  near(quadratic.sites[0].field, -1 / 5);
  near(quartic.sites[0].field, 79 / 181);
  near(exponential.sites[0].field, (Math.exp(2) - 3) / (Math.exp(2) + 3));
  assert.equal(quadratic.distance, 1);
  assert.equal(quartic.distance, 0);
  assert.equal(exponential.distance, 0);
  for (const example of [quadratic, quartic, exponential]) {
    const contributions = example.sites[1].contributions;
    near(contributions[0], -contributions[1]);
  }
});
