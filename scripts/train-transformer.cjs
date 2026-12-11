const { parseArgs } = require('node:util');
const model = require('../assets/trainable-transformer.cjs');

function checkGradients(theta, delta = 1e-5) {
  const { grad } = model.gradient(theta);
  let checked = 0;
  let max = { error: 0 };
  for (const [name, matrix] of Object.entries(theta)) {
    for (const [i, row] of matrix.entries()) {
      for (const [j, value] of row.entries()) {
        let plus;
        let minus;
        try {
          row[j] = value + delta;
          plus = model.evaluate(theta, 'train').loss;
          row[j] = value - delta;
          minus = model.evaluate(theta, 'train').loss;
        } finally {
          row[j] = value;
        }
        const numeric = (plus - minus) / (2 * delta);
        const analytic = grad[name][i][j];
        const error = Math.abs(numeric - analytic);
        if (error > max.error) max = { error, name, row: i + 1, column: j + 1, numeric, analytic };
        checked++;
      }
    }
  }
  return { delta, checked, max };
}

function describe(tokens) {
  return tokens.map(token => model.vocabulary[token]).join(' ');
}

function report(seed, steps, verify, keepWeights = false) {
  let theta = model.initialize(seed);
  const gradients = verify ? checkGradients(theta) : undefined;
  const checkpoints = [];
  for (let step = 0; step <= steps; step++) {
    if (step === steps || model.config.checkpoints.includes(step)) {
      checkpoints.push({
        step, train: model.evaluate(theta, 'train'), validation: model.evaluate(theta, 'validation'),
        parameters: keepWeights ? theta : undefined,
      });
    }
    if (step < steps) theta = model.step(theta);
  }
  const prefixes = ['BOS 0 0 A B', 'BOS 1 0 A B'];
  const generation = prefixes.map(text => {
    const input = model.encode(text);
    const state = model.inspect(theta, input);
    const diagonal = model.inspect(theta, input, true);
    return {
      prefix: text,
      probabilities: state.probabilities.at(-1),
      diagonalProbabilities: diagonal.probabilities.at(-1),
      attentionLastRow: state.weights.map(head => head.at(-1)),
      greedy: describe(model.complete(theta, input, 'greedy')),
      sample73: describe(model.complete(theta, input, 'sample', 73)),
    };
  });
  return {
    config: { ...model.config, seed, steps }, parameterCount: model.parameterCount,
    outputOrder: model.vocabulary.slice(0, model.bos),
    corpus: Object.fromEntries(Object.entries(model.corpus).map(([split, examples]) => [split, examples.map(
      ({ input, targets }) => describe([...input, targets.at(-1)]),
    )])),
    checkpoints, test: model.evaluate(theta, 'test'), diagonalTest: model.evaluate(theta, 'test', true),
    generation, gradients,
  };
}

if (require.main === module) {
  try {
    const { values } = parseArgs({ options: {
      seed: { type: 'string', default: String(model.config.seed) },
      steps: { type: 'string', default: String(model.config.steps) },
      'check-gradients': { type: 'boolean' },
      weights: { type: 'boolean' },
    } });
    if (!/^\d+$/.test(values.seed) || !/^\d+$/.test(values.steps) || !Number.isSafeInteger(Number(values.steps))) {
      throw new RangeError('Semente e número de passos devem ser inteiros não negativos.');
    }
    const result = report(Number(values.seed), Number(values.steps), values['check-gradients'], values.weights);
    console.log(JSON.stringify(result, null, 2));
    if (result.gradients?.max.error > 1e-7) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { checkGradients, report };
