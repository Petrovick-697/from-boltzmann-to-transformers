/* Um bloco causal, retropropagação explícita e um corpus de paridade. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./attention-memory.cjs'));
  } else {
    root.TrainableTransformer = factory(root.AttentionMemory);
  }
})(globalThis, function (attention) {
  'use strict';

  const { softmax } = attention;
  const checkpoints = Object.freeze([0, 10, 30, 80, 160, 240]);
  const config = Object.freeze({
    context: 6, width: 8, heads: 2, feedforward: 16, epsilon: 1e-5,
    learningRate: 0.10, steps: checkpoints.at(-1), seed: 19, checkpoints,
  });
  const { context, width, heads, feedforward, epsilon } = config;
  const vocabulary = Object.freeze(['0', '1', 'A', 'B', 'C', 'EOS', 'BOS']);
  const eos = vocabulary.indexOf('EOS');
  const bos = vocabulary.indexOf('BOS');
  const headWidth = width / heads;
  const headScale = 1 / Math.sqrt(headWidth);
  const shapes = {
    E: [vocabulary.length, width], P: [context, width],
    WQ: [width, width], WK: [width, width], WV: [width, width], WO: [width, width],
    gA: [1, width], bA: [1, width], gF: [1, width], bF: [1, width],
    W1: [width, feedforward], b1: [1, feedforward], W2: [feedforward, width], b2: [1, width],
    WU: [width, bos], bU: [1, bos],
  };
  const parameterCount = Object.values(shapes).reduce((total, [n, m]) => total + n * m, 0);
  const splitNames = ['train', 'validation', 'test'];

  function random(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
      throw new RangeError('A semente deve ser um inteiro sem sinal de 32 bits.');
    }
    let state = seed;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 2 ** 32;
    };
  }

  function encode(text) {
    if (typeof text !== 'string' || !text.trim()) throw new RangeError('A sequência deve conter tokens.');
    return text.trim().split(/\s+/).map(symbol => {
      const token = vocabulary.indexOf(symbol);
      if (token < 0) throw new RangeError('Token fora do vocabulário: ' + symbol);
      return token;
    });
  }

  function makeCorpus() {
    const sets = { train: [], validation: [], test: [] };
    const distractors = ['A', 'B', 'C'];
    for (const a of [0, 1]) {
      for (const b of [0, 1]) {
        for (const [r, first] of distractors.entries()) {
          for (const [s, second] of distractors.entries()) {
            const sequence = encode(['BOS', a, b, first, second, (a + b) % 2, 'EOS'].join(' '));
            sets[splitNames[(r + s) % 3]].push(Object.freeze({
              input: Object.freeze(sequence.slice(0, -1)),
              targets: Object.freeze(sequence.slice(1)),
            }));
          }
        }
      }
    }
    for (const split of splitNames) Object.freeze(sets[split]);
    return Object.freeze(sets);
  }

  const corpus = makeCorpus();

  function zeros(n, m) {
    return Array.from({ length: n }, () => Array(m).fill(0));
  }

  function parameters(make) {
    return Object.fromEntries(Object.entries(shapes).map(([name, [n, m]]) => [name, make(name, n, m)]));
  }

  function initialize(seed = config.seed) {
    const draw = random(seed);
    return parameters((name, n, m) => {
      const matrix = zeros(n, m);
      if (name.startsWith('g')) return [matrix[0].fill(1)];
      if (name.startsWith('b')) return matrix;
      const limit = name === 'E' || name === 'P' ? 0.3 : Math.sqrt(6 / (n + m));
      return matrix.map(row => row.map(() => limit * (2 * draw() - 1)));
    });
  }

  function checkParameters(theta) {
    for (const [name, [n, m]] of Object.entries(shapes)) {
      const matrix = theta?.[name];
      if (!Array.isArray(matrix) || matrix.length !== n ||
          [...matrix].some(row => !Array.isArray(row) || row.length !== m || ![...row].every(Number.isFinite))) {
        throw new RangeError('Dimensão ou valor inválido em ' + name + '.');
      }
    }
  }

  function checkPrefix(input) {
    if (!Array.isArray(input) || input[0] !== bos || input.length > context ||
        ![...input.slice(1)].every(token => Number.isInteger(token) && token >= 0 && token < eos)) {
      throw new RangeError('O prefixo começa em BOS e admite até cinco tokens lexicais.');
    }
  }

  function add(first, second) {
    return first.map((row, i) => row.map((value, j) => value + second[i][j]));
  }

  function project(input, weights, bias) {
    const n = input.length;
    const m = weights[0].length;
    const output = zeros(n, m);
    for (let i = 0; i < n; i++) {
      if (bias) output[i] = bias[0].slice();
      for (const [k, value] of input[i].entries()) {
        for (let j = 0; j < m; j++) output[i][j] += value * weights[k][j];
      }
    }
    return output;
  }

  function projectAdjoint(input, weights, upstream, weightGradient, biasGradient) {
    const result = zeros(input.length, weights.length);
    for (const [i, row] of upstream.entries()) {
      for (const [j, adjoint] of row.entries()) {
        if (biasGradient) biasGradient[0][j] += adjoint;
        for (const [k, value] of input[i].entries()) {
          weightGradient[k][j] += value * adjoint;
          result[i][k] += weights[k][j] * adjoint;
        }
      }
    }
    return result;
  }

  function normalize(input, gain, bias) {
    const centered = input.map(row => {
      const mean = row.reduce((total, value) => total + value, 0) / width;
      return row.map(value => value - mean);
    });
    const inverseScale = centered.map(row => {
      const variance = row.reduce((total, value) => total + value ** 2, 0) / width;
      return 1 / Math.sqrt(variance + epsilon);
    });
    const standardized = centered.map((row, i) => row.map(value => value * inverseScale[i]));
    const output = standardized.map(row => row.map((value, j) => gain[0][j] * value + bias[0][j]));
    return { output, standardized, inverseScale };
  }

  function normalizeAdjoint(cache, gain, upstream, gainGradient, biasGradient) {
    return upstream.map((row, i) => {
      const normalized = cache.standardized[i];
      let sum = 0;
      let aligned = 0;
      const weighted = row.map((adjoint, j) => {
        gainGradient[0][j] += adjoint * normalized[j];
        biasGradient[0][j] += adjoint;
        const value = adjoint * gain[0][j];
        sum += value;
        aligned += value * normalized[j];
        return value;
      });
      return weighted.map((value, j) => cache.inverseScale[i] * (value - (sum + normalized[j] * aligned) / width));
    });
  }

  function attend(q, k, v, selfOnly) {
    const n = q.length;
    const mixed = zeros(n, width);
    const weights = Array.from({ length: heads }, () => zeros(n, n));
    for (let h = 0; h < heads; h++) {
      const start = h * headWidth;
      const end = start + headWidth;
      for (let i = 0; i < n; i++) {
        const first = selfOnly ? i : 0;
        const scores = [];
        for (let j = first; j <= i; j++) {
          let dot = 0;
          for (let c = start; c < end; c++) dot += q[i][c] * k[j][c];
          scores.push(dot * headScale);
        }
        for (const [offset, probability] of softmax(scores).entries()) {
          const j = first + offset;
          weights[h][i][j] = probability;
          for (let c = start; c < end; c++) mixed[i][c] += probability * v[j][c];
        }
      }
    }
    return { mixed, weights };
  }

  function attentionAdjoint({ q, k, v, mixed, weights }, upstream) {
    const n = q.length;
    const dQ = zeros(n, width);
    const dK = zeros(n, width);
    const dV = zeros(n, width);
    for (let h = 0; h < heads; h++) {
      const start = h * headWidth;
      const end = start + headWidth;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j <= i; j++) {
          const probability = weights[h][i][j];
          let effect = 0;
          for (let c = start; c < end; c++) {
            dV[j][c] += probability * upstream[i][c];
            effect += upstream[i][c] * (v[j][c] - mixed[i][c]);
          }
          const scoreGradient = probability * effect * headScale;
          for (let c = start; c < end; c++) {
            dQ[i][c] += scoreGradient * k[j][c];
            dK[j][c] += scoreGradient * q[i][c];
          }
        }
      }
    }
    return { dQ, dK, dV };
  }

  function forward(theta, input, selfOnly = false) {
    const x = add(input.map(token => theta.E[token]), theta.P);
    const first = normalize(x, theta.gA, theta.bA);
    const q = project(first.output, theta.WQ);
    const k = project(first.output, theta.WK);
    const v = project(first.output, theta.WV);
    const { mixed, weights } = attend(q, k, v, selfOnly);
    const residual = add(x, project(mixed, theta.WO));
    const second = normalize(residual, theta.gF, theta.bF);
    const activated = project(second.output, theta.W1, theta.b1).map(row => row.map(Math.tanh));
    const hidden = add(residual, project(activated, theta.W2, theta.b2));
    const logits = project(hidden, theta.WU, theta.bU);
    return { x, first, q, k, v, mixed, weights, residual, second, activated, hidden, logits };
  }

  function backward(theta, input, state, dLogits, grad) {
    const dHidden = projectAdjoint(state.hidden, theta.WU, dLogits, grad.WU, grad.bU);
    const dActivated = projectAdjoint(state.activated, theta.W2, dHidden, grad.W2, grad.b2);
    const dPreActivation = dActivated.map((row, i) => row.map((adjoint, j) => adjoint * (1 - state.activated[i][j] ** 2)));
    const dSecond = projectAdjoint(state.second.output, theta.W1, dPreActivation, grad.W1, grad.b1);
    const dResidual = add(dHidden, normalizeAdjoint(state.second, theta.gF, dSecond, grad.gF, grad.bF));
    const dMixed = projectAdjoint(state.mixed, theta.WO, dResidual, grad.WO);
    const { dQ, dK, dV } = attentionAdjoint(state, dMixed);
    const fromQuery = projectAdjoint(state.first.output, theta.WQ, dQ, grad.WQ);
    const fromKey = projectAdjoint(state.first.output, theta.WK, dK, grad.WK);
    const fromValue = projectAdjoint(state.first.output, theta.WV, dV, grad.WV);
    const dFirst = add(add(fromQuery, fromKey), fromValue);
    const dX = add(dResidual, normalizeAdjoint(state.first, theta.gA, dFirst, grad.gA, grad.bA));
    for (const [i, token] of input.entries()) {
      for (const [j, adjoint] of dX[i].entries()) {
        grad.E[token][j] += adjoint;
        grad.P[i][j] += adjoint;
      }
    }
  }

  function crossEntropy(logits, target) {
    const maximum = Math.max(...logits);
    const masses = logits.map(logit => Math.exp(logit - maximum));
    const total = masses.reduce((sum, value) => sum + value, 0);
    return {
      loss: (maximum - logits[target]) + Math.log(total),
      adjoint: masses.map((mass, j) => mass / total - Number(j === target)),
    };
  }

  function argmax(values) {
    return values.indexOf(Math.max(...values));
  }

  function measure(theta, examples, grad, selfOnly) {
    const positionLoss = Array(context).fill(0);
    const denominator = examples.length * context;
    let correct = 0;
    for (const { input, targets } of examples) {
      const state = forward(theta, input, selfOnly);
      const adjoints = state.logits.map((logits, i) => {
        const { loss, adjoint } = crossEntropy(logits, targets[i]);
        positionLoss[i] += loss;
        return adjoint.map(value => value / denominator);
      });
      const answer = context - 2;
      correct += Number(argmax(state.logits[answer]) === targets[answer]);
      if (grad) backward(theta, input, state, adjoints, grad);
    }
    const loss = positionLoss.reduce((sum, value) => sum + value, 0) / denominator;
    return { loss, positionLoss: positionLoss.map(value => value / examples.length), correct, count: examples.length };
  }

  function evaluate(theta, split, selfOnly = false) {
    checkParameters(theta);
    if (!splitNames.includes(split)) throw new RangeError('Partição do corpus desconhecida.');
    return measure(theta, corpus[split], null, selfOnly);
  }

  function gradient(theta) {
    checkParameters(theta);
    const grad = parameters((_, n, m) => zeros(n, m));
    const { loss } = measure(theta, corpus.train, grad, false);
    return { loss, grad };
  }

  function step(theta) {
    const { grad } = gradient(theta);
    return parameters(name => theta[name].map((row, i) => row.map(
      (value, j) => value - config.learningRate * grad[name][i][j],
    )));
  }

  function inspect(theta, input, selfOnly = false) {
    checkParameters(theta);
    checkPrefix(input);
    const state = forward(theta, input, selfOnly);
    return { ...state, probabilities: state.logits.map(softmax) };
  }

  function sample(probabilities, draw) {
    let cumulative = 0;
    let last = 0;
    for (const [j, probability] of probabilities.entries()) {
      if (probability === 0) continue;
      last = j;
      cumulative += probability;
      if (draw < cumulative) return j;
    }
    return last;
  }

  function complete(theta, input, method = 'greedy', seed = 73) {
    checkParameters(theta);
    checkPrefix(input);
    if (method !== 'greedy' && method !== 'sample') throw new RangeError('Regra de geração desconhecida.');
    const draw = random(seed);
    const prefix = input.slice();
    const added = [];
    while (prefix.length <= context) {
      const logits = forward(theta, prefix).logits.at(-1);
      const token = method === 'greedy' ? argmax(logits) : sample(softmax(logits), draw());
      added.push(token);
      if (token === eos) break;
      prefix.push(token);
    }
    return added;
  }

  return Object.freeze({ config, vocabulary, eos, bos, parameterCount, corpus, encode, initialize, inspect, evaluate, gradient, step, complete });
});
