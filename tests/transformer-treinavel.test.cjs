const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../assets/trainable-transformer.cjs');
const { retrieve } = require('../assets/attention-memory.cjs');
const { checkGradients } = require('../scripts/train-transformer.cjs');
const archived = [
  require('../docs/experimentos/capitulo-29/semente-19.json'),
  require('../docs/experimentos/capitulo-29/semente-29.json'),
  require('../docs/experimentos/capitulo-29/semente-41.json'),
];

function between(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' difere de ' + expected);
}

test('Transformer treinável: partições disjuntas, alvos deslocados e paridade balanceada', () => {
  const sequences = new Set();
  for (const [split, examples] of Object.values(model.corpus).entries()) {
    const labels = [0, 0];
    assert.equal(examples.length, 12);
    for (const { input, targets } of examples) {
      const [bos, a, b, r, s, answer] = input;
      assert.equal(input.length, 6);
      assert.equal(bos, model.bos);
      assert.equal((r + s - 4) % 3, split);
      assert.equal((a + b) % 2, answer);
      assert.deepEqual(targets, [a, b, r, s, answer, model.eos]);
      labels[answer]++;
      sequences.add(input.join(','));
    }
    assert.deepEqual(labels, [6, 6]);
  }
  assert.equal(sequences.size, 36);
  assert.deepEqual(model.encode('  BOS\t1 0 A B '), [model.bos, 1, 0, 2, 3]);
  assert.throws(() => model.encode('BOS D'), RangeError);
});

test('Transformer treinável: normalização de linha e softmax resistem aos casos limite', () => {
  const theta = model.initialize(19);
  for (const row of theta.E) row.fill(0.3);
  for (const row of theta.P) row.fill(0.2);
  for (const row of theta.WU) row.fill(0);
  theta.bU[0] = [1000, 1001, 1002, 1003, 1004, 1005];
  const prefix = model.encode('BOS 1 0 A B');
  const first = model.inspect(theta, prefix);
  assert.ok(first.first.standardized.flat().every(value => value === 0));
  const largeLoss = model.evaluate(theta, 'train').loss;
  theta.bU[0] = [0, 1, 2, 3, 4, 5];
  const second = model.inspect(theta, prefix);
  assert.deepEqual(first.probabilities, second.probabilities);
  assert.equal(largeLoss, model.evaluate(theta, 'train').loss);
  between(first.probabilities[0].reduce((sum, value) => sum + value, 0), 1);
});

test('Transformer treinável: as duas cabeças reproduzem a leitura de referência com prefixo causal', () => {
  const theta = model.initialize(29);
  const prefix = model.encode('BOS 0 1 A B 1');
  const { weights, q, k, v, mixed, logits } = model.inspect(theta, prefix);
  for (const [h, matrix] of weights.entries()) {
    const columns = row => row.slice(h * 4, h * 4 + 4);
    for (const [i, row] of matrix.entries()) {
      const reference = retrieve(columns(q[i]), k.slice(0, i + 1).map(columns), v.slice(0, i + 1).map(columns), 0.5);
      assert.deepEqual(row.slice(i + 1), Array(prefix.length - i - 1).fill(0));
      assert.deepEqual(row.slice(0, i + 1), reference.weights);
      for (const [j, value] of columns(mixed[i]).entries()) between(value, reference.output[j]);
    }
  }
  assert.deepEqual(logits.slice(0, 5), model.inspect(theta, prefix.slice(0, 5)).logits);
  const changed = model.inspect(theta, model.encode('BOS 0 1 A C 0'));
  assert.deepEqual(logits.slice(0, 4), changed.logits.slice(0, 4));

  const diagonal = model.inspect(theta, prefix, true);
  for (const matrix of diagonal.weights) {
    for (const [i, row] of matrix.entries()) assert.deepEqual(row, row.map((_, j) => Number(i === j)));
  }
  const changedBit = model.inspect(theta, model.encode('BOS 1 1 A B 1'), true);
  assert.deepEqual(diagonal.logits[4], changedBit.logits[4]);
});

test('Transformer treinável: o adjunto do lote confere nos 726 parâmetros', () => {
  const theta = model.initialize();
  const { checked, max } = checkGradients(theta);
  assert.equal(checked, model.parameterCount);
  assert.equal(checked, 726);
  assert.ok(max.error < 1e-7, JSON.stringify(max));
  assert.deepEqual(theta, model.initialize());
  const { grad } = model.gradient(theta);
  const next = model.step(theta);
  assert.equal(next.P[0][0], theta.P[0][0] - model.config.learningRate * grad.P[0][0]);
  assert.ok(model.evaluate(next, 'train').loss < model.evaluate(theta, 'train').loss);
});

test('Transformer treinável: o treino reduz a perda e os pesos arquivados reproduzem as medições', () => {
  for (const run of archived) {
    assert.deepEqual(run.checkpoints.map(point => point.step), model.config.checkpoints);
    assert.deepEqual(run.checkpoints[0].parameters, model.initialize(run.config.seed));
    for (const point of run.checkpoints) {
      for (const split of ['train', 'validation']) {
        const result = model.evaluate(point.parameters, split);
        between(result.loss, point[split].loss, 1e-10);
        assert.equal(result.correct, point[split].correct);
      }
    }
    const last = run.checkpoints.at(-1).parameters;
    const test = model.evaluate(last, 'test');
    const diagonal = model.evaluate(last, 'test', true);
    between(test.loss, run.test.loss, 1e-10);
    assert.equal(test.correct, run.test.correct);
    assert.equal(diagonal.correct, run.diagonalTest.correct);
  }
  const [primary, , second] = archived;
  let theta = model.initialize(primary.config.seed);
  for (let step = 0; step < 30; step++) theta = model.step(theta);
  between(model.evaluate(theta, 'train').loss, primary.checkpoints[2].train.loss, 1e-7);
  assert.equal(primary.test.correct, 6);
  assert.equal(second.test.correct, 12);
  assert.equal(second.diagonalTest.correct, 0);
  assert.equal(primary.checkpoints.at(-1).step, 240);
  between(primary.checkpoints.at(-1).train.loss, 0.54151, 5e-6);
  between(primary.test.positionLoss[3], 4.42365, 5e-6);
  between(second.test.loss, 1.11713, 5e-6);
  assert.ok(primary.checkpoints.at(-1).validation.loss > primary.checkpoints[2].validation.loss);
});

test('Transformer treinável: geração respeita EOS e o limite de contexto', () => {
  const theta = model.initialize(0);
  const prefix = model.encode('BOS 1 0 A B');
  assert.deepEqual(model.complete(theta, prefix, 'sample', 73), model.complete(theta, prefix, 'sample', 73));
  for (const row of theta.WU) row.fill(0);
  theta.bU[0] = [0, 0, 0, 0, 0, 10];
  assert.deepEqual(model.complete(theta, prefix), [model.eos]);
  theta.bU[0] = [10, 0, 0, 0, 0, 0];
  assert.deepEqual(model.complete(theta, prefix), [0, 0]);
  assert.throws(() => model.inspect(theta, model.encode('BOS 1 0 A B 1 0')), RangeError);
  assert.throws(() => model.inspect(theta, model.encode('BOS EOS')), RangeError);
  assert.throws(() => model.initialize(-1), RangeError);
  assert.throws(() => model.evaluate(theta, 'desconhecida'), RangeError);
  assert.throws(() => model.inspect({ ...theta, WK: [] }, prefix), RangeError);
});
