const assert = require('node:assert/strict');
const test = require('node:test');
const { profile } = require('../assets/hopfield-statistics.cjs');

test('Interferência de Hopfield: a lei binomial coincide com a enumeração das matrizes de pesos', () => {
  const neurons = 4;
  const memories = 3;
  const realizations = 2 ** (neurons * (memories - 1));
  const results = profile(neurons, memories);
  for (const [flips, point] of results.points.entries()) {
    const cue = Array.from({ length: neurons }, (_, i) => i < flips ? -1 : 1);
    let errors = 0;
    for (let word = 0; word < realizations; word += 1) {
      const patterns = Array.from({ length: memories - 1 }, (_, mu) =>
        Array.from({ length: neurons }, (_, i) => word & (1 << (mu * neurons + i)) ? 1 : -1)
      );
      for (let i = 0; i < neurons; i += 1) {
        let scaledField = 0;
        for (let j = 0; j < neurons; j += 1) {
          if (j === i) continue;
          const weight = 1 + patterns.reduce((sum, pattern) => sum + pattern[i] * pattern[j], 0);
          scaledField += weight * cue[j];
        }
        if (scaledField < 0 || (scaledField === 0 && cue[i] === -1)) errors += 1;
      }
    }
    assert.ok(Math.abs(point.error - errors / (neurons * realizations)) < 1e-14);
  }
  assert.equal(results.deviation, Math.sqrt(6) / 4);
});

test('Interferência de Hopfield: tabela do capítulo e empates no caso de uma memória', () => {
  const points = profile(9, 3).points;
  const expected = [697, 2517, 6885, 14893, 26333];
  for (const [i, point] of points.entries()) {
    assert.ok(Math.abs(point.error - expected[i] / 65536) < 1e-14);
    assert.equal(point.overlap, (9 - 2 * i) / 9);
  }
  assert.deepEqual(profile(8, 1).points.map(point => point.error), [0, 0, 0, 0, 0.5]);
  assert.deepEqual(profile(9, 1).points.map(point => point.error), [0, 0, 0, 0, 0]);
});

test('Interferência de Hopfield: extremos da bancada produzem probabilidades válidas', () => {
  const largest = profile(200, 60).points;
  assert.equal(largest.length, 101);
  assert.ok(largest.every(point => Number.isFinite(point.error) && point.error >= 0 && point.error <= 0.5 + 1e-14));
  assert.ok(largest.every((point, i) => i === 0 || point.error >= largest[i - 1].error));
  assert.ok(Math.abs(largest.at(-1).error - 0.5) < 1e-14);
  assert.throws(() => profile(1, 2), RangeError);
  assert.throws(() => profile(10, 0), RangeError);
});
