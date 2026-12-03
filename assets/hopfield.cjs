(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HopfieldChapter = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  // Integers encode W, b, h and E in units of 1/scale.
  function scenario(pattern, initial, coupling, biases, scale) {
    const weights = pattern.map((sign, i) => Object.freeze(
      pattern.map((neighbor, j) => i === j ? 0 : coupling * sign * neighbor)
    ));
    return Object.freeze({
      pattern: Object.freeze(pattern),
      initial: Object.freeze(initial),
      weights: Object.freeze(weights),
      biases: Object.freeze(biases),
      scale,
    });
  }

  const scenarios = Object.freeze({
    recuperacao: scenario([1, 1, -1, 1, -1], [-1, 1, -1, 1, -1], 1, [0, 0, 0, 0, 0], 5),
    ciclo: scenario([1, 1], [1, -1], 1, [0, 0], 1),
    vies: scenario([1, 1], [1, -1], 2, [1, 0], 2),
  });

  function analyze(network, state) {
    const fields = network.weights.map((row, i) => row.reduce(
      (field, weight, j) => field + weight * state[j], network.biases[i]
    ));
    let energy = 0;
    let errors = 0;
    state.forEach((sign, i) => {
      energy -= network.biases[i] * sign;
      for (let j = 0; j < i; j += 1) energy -= network.weights[i][j] * sign * state[j];
      errors += Number(sign !== network.pattern[i]);
    });
    return { fields, energy, errors, fixed: state.every((sign, i) => sign * fields[i] >= 0) };
  }

  function update(network, state, index) {
    const { fields } = analyze(network, state);
    return state.map((sign, i) => (index === null || i === index) && fields[i] !== 0 ? Math.sign(fields[i]) : sign);
  }

  function energyExtrema(network) {
    const energies = Array.from({ length: 2 ** network.pattern.length }, (_, mask) => {
      const state = network.pattern.map((_, i) => (mask & (1 << i)) ? 1 : -1);
      return analyze(network, state).energy;
    });
    return { low: Math.min(...energies), high: Math.max(...energies) };
  }

  return Object.freeze({ scenarios, analyze, update, energyExtrema });
});
