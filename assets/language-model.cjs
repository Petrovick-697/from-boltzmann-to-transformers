/* Lei tabular e política de amostragem do capítulo de modelos de linguagem. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./attention-memory.cjs'));
  } else {
    root.LanguageModelLab = factory(root.AttentionMemory);
  }
})(globalThis, function (attention) {
  'use strict';

  const vocabulary = Object.freeze(['A', 'B', 'C', 'EOS']);
  const eos = vocabulary.length - 1;
  const temperatureRange = Object.freeze({ min: 0.25, max: 3, step: 0.25 });
  const transitions = [
    [12, 4, 2],
    [2, 6, 1],
    [1, 1, 1],
  ];
  const starts = transitions.map(row => row.reduce((sum, count) => sum + count, 0));
  const methods = ['full', 'top-k', 'top-p'];
  const topK = 2;
  const topP = 0.8;

  function restrict(probabilities, method) {
    if (method === 'full') return { sampling: probabilities.slice(), retained: 1 };

    const ranked = probabilities.map((probability, token) => ({ token, probability }))
      .filter(entry => entry.probability > 0)
      .sort((first, second) => second.probability - first.probability || first.token - second.token);
    const selected = new Set();
    let retained = 0;
    for (const { token, probability } of ranked) {
      selected.add(token);
      retained += probability;
      if (method === 'top-k' ? selected.size === topK : retained >= topP) break;
    }
    if (selected.size === ranked.length) return { sampling: probabilities.slice(), retained: 1 };
    const sampling = probabilities.map((probability, token) => selected.has(token) ? probability / retained : 0);
    return { sampling, retained };
  }

  function choose(probabilities, quantile) {
    let accumulated = 0;
    let last;
    for (const [token, weight] of probabilities.entries()) {
      if (weight === 0) continue;
      last = token;
      accumulated += weight;
      if (quantile < accumulated) return token;
    }
    // A soma em ponto flutuante pode ficar ligeiramente abaixo de um.
    return last;
  }

  function frame(prefix, temperature, method, quantile) {
    if (!Array.isArray(prefix) || prefix.length > 2 ||
        !Array.from(prefix).every(token => Number.isInteger(token) && token >= 0 && token < eos)) {
      throw new RangeError('O prefixo deve conter até dois símbolos de A a C.');
    }
    if (!Number.isFinite(temperature) || temperature < temperatureRange.min || temperature > temperatureRange.max) {
      throw new RangeError('A temperatura está fora do intervalo da bancada.');
    }
    if (!methods.includes(method)) throw new RangeError('Regra de amostragem desconhecida.');
    if (!Number.isFinite(quantile) || quantile < 0 || quantile >= 1) {
      throw new RangeError('O valor do sorteio deve pertencer a [0,1).');
    }

    let tempered;
    if (prefix.length === 2) {
      tempered = [0, 0, 0, 1];
    } else {
      const counts = prefix.length === 0 ? starts : transitions[prefix[0]];
      const scores = counts.map(count => Math.log(count) / temperature);
      tempered = [...attention.softmax(scores), 0];
    }
    const { sampling, retained } = restrict(tempered, method);
    return { tempered, sampling, retained, next: choose(sampling, quantile) };
  }

  return Object.freeze({ vocabulary, eos, temperatureRange, frame });
});
