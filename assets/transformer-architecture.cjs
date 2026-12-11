/* Passe de um bloco causal com os pesos fixados no capítulo. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./attention-memory.cjs'));
  } else {
    root.TransformerArchitecture = factory(root.AttentionMemory);
  }
})(globalThis, function (attention) {
  'use strict';

  const { retrieve, softmax } = attention;
  const embeddings = [
    [1, 0, -1],
    [0, 1, -1],
    [-1, 0, 1],
    [0, -1, 1],
  ];
  const abc = [embeddings[0], embeddings[1], embeddings[2]];
  const abd = [embeddings[0], embeddings[1], embeddings[3]];
  const epsilon = 1 / 3;

  function add(first, second) {
    return first.map((value, index) => value + second[index]);
  }

  function normalize(row) {
    const mean = row.reduce((sum, value) => sum + value, 0) / row.length;
    const centered = row.map(value => value - mean);
    const variance = centered.reduce((sum, value) => sum + value ** 2, 0) / row.length;
    const scale = Math.sqrt(variance + epsilon);
    return centered.map(value => value / scale);
  }

  function feedforward(row) {
    const first = Math.max(0, row[0] - row[1]);
    const second = Math.max(0, row[1] - row[2]);
    return [first, second, -first - second];
  }

  function read(sequence, position, preNorm) {
    const prefix = sequence.slice(0, position);
    const attentionInput = preNorm ? prefix.map(normalize) : prefix;
    const { weights, output: [value] } = retrieve(
      [attentionInput[position - 1][0]],
      attentionInput.map(row => [row[1]]),
      attentionInput.map(row => [row[2]]),
    );
    const firstResidual = add(prefix[position - 1], [value, -value, 0]);
    const afterAttention = preNorm ? firstResidual : normalize(firstResidual);
    const feedforwardInput = preNorm ? normalize(afterAttention) : afterAttention;
    const secondResidual = add(afterAttention, feedforward(feedforwardInput));
    const hidden = preNorm ? secondResidual : normalize(secondResidual);
    const logits = embeddings.map(embedding =>
      embedding.reduce((sum, coordinate, index) => sum + coordinate * hidden[index], 0));

    return {
      weights: [...weights, ...Array(sequence.length - position).fill(0)],
      afterAttention,
      hidden,
      logits,
      probabilities: softmax(logits),
    };
  }

  function frame(position, order) {
    if (!Number.isInteger(position) || position < 1 || position > abc.length) {
      throw new RangeError('A posição deve ser um inteiro de 1 a 3.');
    }
    if (order !== 'pre' && order !== 'post') {
      throw new RangeError('A ordem deve ser pre-norm ou post-norm.');
    }
    const preNorm = order === 'pre';
    const first = read(abc, position, preNorm);
    const second = read(abd, position, preNorm);
    const distance = first.probabilities.reduce((sum, probability, index) =>
      sum + Math.abs(probability - second.probabilities[index]), 0) / 2;
    return { first, second, distance };
  }

  return Object.freeze({ frame });
});
