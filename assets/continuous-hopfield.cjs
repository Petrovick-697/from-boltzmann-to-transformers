(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ContinuousHopfield = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function update(beta, x) {
    return Math.tanh(beta * x);
  }

  function energy(beta, x) {
    const magnitude = Math.abs(beta * x);
    const logCosh = magnitude < 1
      ? Math.log1p(2 * Math.sinh(magnitude / 2) ** 2)
      : magnitude + Math.log1p(Math.exp(-2 * magnitude)) - Math.LN2;
    return x * x / 2 - logCosh / beta;
  }

  function trajectory(beta, start, steps) {
    const states = [start];
    for (let index = 0; index < steps; index += 1) {
      states.push(update(beta, states[index]));
    }
    return states;
  }

  function slope(beta, x) {
    return beta * (1 - update(beta, x) ** 2);
  }

  return { energy, slope, trajectory, update };
});
