const assert = require('node:assert/strict');
const { test } = require('node:test');
const { frame } = require('../assets/transformer-architecture.cjs');
const { softmax } = require('../assets/attention-memory.cjs');

function equalWithin(actual, expected, tolerance = 1e-12) {
  assert.equal(actual.length, expected.length);
  for (const [index, value] of actual.entries()) {
    assert.ok(Math.abs(value - expected[index]) <= tolerance, value + ' difere de ' + expected[index]);
  }
}

test('Transformer: a primeira posição reproduz os dois cálculos analíticos', () => {
  const pre = frame(1, 'pre').first;
  const post = frame(1, 'post').first;
  assert.deepEqual(pre.weights, [1, 0, 0]);
  assert.deepEqual(pre.afterAttention, [0, 1, -1]);
  assert.deepEqual(post.afterAttention, pre.afterAttention);
  assert.deepEqual(pre.hidden, [0, 3, -3]);
  assert.deepEqual(pre.logits, [3, 6, -3, -6]);
  equalWithin(post.logits, pre.logits.map(score => score / Math.sqrt(19 / 3)));
  assert.ok(Math.abs(pre.probabilities[1] - 0.9524565843419586) < 1e-13);
  assert.ok(Math.abs(post.probabilities[1] - 0.7462325372920517) < 1e-13);
});

test('Transformer: trocar o sufixo conserva as leituras causais do prefixo', () => {
  for (const order of ['pre', 'post']) {
    for (const position of [1, 2]) {
      const { first, second, distance } = frame(position, order);
      assert.deepEqual(first, second);
      assert.equal(distance, 0);
    }
    const { first, second, distance } = frame(3, order);
    const kappa = 2 + Math.exp(-1);
    equalWithin(first.weights, [1 / kappa, Math.exp(-1) / kappa, 1 / kappa]);
    equalWithin(second.weights, [1 / 3, 1 / 3, 1 / 3]);
    for (const { probabilities } of [first, second]) {
      assert.ok(probabilities.every(weight => weight > 0));
      assert.ok(Math.abs(probabilities.reduce((sum, weight) => sum + weight, 0) - 1) < 1e-14);
    }
    const expected = order === 'pre' ? 0.45995685439374734 : 0.47739678023283183;
    assert.ok(Math.abs(distance - expected) < 1e-13);
  }
  for (const position of [0, 4, 1.5]) assert.throws(() => frame(position, 'pre'), RangeError);
  assert.throws(() => frame(1, 'unknown'), RangeError);
});

test('Transformer: a normalização dos logits é estável sob um deslocamento comum', () => {
  equalWithin(softmax([1300, 1301, 1299]), softmax([0, 1, -1]));
  assert.throws(() => softmax([]), RangeError);
  assert.throws(() => softmax([0, Infinity]), RangeError);
});
