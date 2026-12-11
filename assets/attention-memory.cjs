/* Leitura de registros vetoriais; chaves e valores ocupam linhas.
 * A energia da bancada reutiliza o modelo de Hopfield de duas memórias.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./continuous-hopfield.cjs'));
  } else root.AttentionMemory = factory(root.ContinuousHopfield);
})(typeof globalThis === 'object' ? globalThis : this, function (hopfield) {
  'use strict';

  function vector(value, size) {
    return Array.isArray(value) && value.length === size && value.every(Number.isFinite);
  }

  function softmax(scores) {
    if (!Array.isArray(scores) || scores.length === 0 || !scores.every(Number.isFinite)) {
      throw new RangeError('A softmax requer uma lista não vazia de escores finitos.');
    }
    const largest = scores.reduce((maximum, score) => Math.max(maximum, score), -Infinity);
    const masses = scores.map(score => Math.exp(score - largest));
    const total = masses.reduce((sum, mass) => sum + mass, 0);
    return masses.map(mass => mass / total);
  }

  function retrieve(query, keys, values, beta = 1) {
    const dimension = Array.isArray(query) ? query.length : 0;
    const count = Array.isArray(keys) ? keys.length : 0;
    const valueDimension = Array.isArray(values?.[0]) ? values[0].length : 0;
    if (!(Number.isFinite(beta) && beta > 0) || dimension < 1 || count < 1 ||
        valueDimension < 1 || !vector(query, dimension) ||
        !keys.every(key => vector(key, dimension)) ||
        !Array.isArray(values) || values.length !== count ||
        !values.every(value => vector(value, valueDimension))) {
      throw new RangeError('Vetores finitos, dimensões compatíveis e beta positivo são necessários.');
    }
    const scores = keys.map(key =>
      beta * key.reduce((sum, coordinate, index) => sum + coordinate * query[index], 0));
    if (!scores.every(Number.isFinite)) throw new RangeError('Os escores excedem a faixa numérica.');
    const weights = softmax(scores);
    const output = Array.from({ length: valueDimension }, (_, coordinate) =>
      values.reduce((sum, value, index) => sum + weights[index] * value[coordinate], 0));
    return { weights, output };
  }

  function pair(beta, key, contrast, center, query) {
    if (!(Number.isFinite(key) && key > 0) ||
        ![contrast, center].every(Number.isFinite)) {
      throw new RangeError('A escala das chaves deve ser positiva e os valores, finitos.');
    }
    return retrieve([query], [[-key], [key]], [[center - contrast], [center + contrast]], beta);
  }

  function trajectory(beta, key, contrast, center, start, steps) {
    if (!Number.isInteger(steps) || steps < 0 || steps > 512) {
      throw new RangeError('O número de passos deve ser inteiro entre zero e 512.');
    }
    const states = [start];
    pair(beta, key, contrast, center, start);
    for (let index = 0; index < steps; index += 1) {
      states.push(pair(beta, key, contrast, center, states.at(-1)).output[0]);
    }
    return states;
  }

  function referenceEnergy(beta, key, query) {
    pair(beta, key, key, 0, query);
    return hopfield.energy(beta, key * query) + (1 - key * key) * query * query / 2;
  }

  return { retrieve, softmax, pair, trajectory, referenceEnergy };
});
