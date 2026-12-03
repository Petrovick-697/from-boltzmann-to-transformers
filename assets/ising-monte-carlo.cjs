/* Ising 4 × 4 periódico: enumeração de referência e dois núcleos de amostragem. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IsingMonteCarlo = api;
})(globalThis, function () {
  'use strict';
  const side = 4;
  const size = side ** 2;
  const seed = 51349;
  const index = (row, column) => ((row + side) % side) * side + (column + side) % side;
  const neighbours = Array.from({ length: size }, (_, site) => {
    const row = Math.floor(site / side);
    const column = site % side;
    return [index(row, column + 1), index(row + 1, column),
      index(row, column - 1), index(row - 1, column)];
  });

  function observe(spins) {
    let spinSum = 0;
    let bondSum = 0;
    for (let site = 0; site < size; site += 1) {
      const spin = spins[site];
      const [right, down] = neighbours[site];
      spinSum += spin;
      bondSum += spin * (spins[right] + spins[down]);
    }
    return { spinSum, bondSum };
  }

  let spectrum;
  function countConfigurations() {
    const bins = new Map();
    const spins = new Int8Array(size);
    for (let mask = 0; mask < 2 ** size; mask += 1) {
      for (let site = 0; site < size; site += 1) spins[site] = 2 * ((mask >> site) & 1) - 1;
      const { spinSum, bondSum } = observe(spins);
      const key = (bondSum + 2 * size) * (2 * size + 1) + spinSum + size;
      const bin = bins.get(key);
      if (bin) bin.count += 1;
      else bins.set(key, { spinSum, bondSum, count: 1 });
    }
    return [...bins.values()];
  }

  function exact(coupling, field) {
    spectrum ??= countConfigurations();
    // O expoente máximo para K >= 0 é o de um dos estados uniformes.
    const shift = size * (2 * coupling + Math.abs(field));
    let normalizer = 0;
    let spinMoment = 0;
    let bondMoment = 0;
    for (const { spinSum, bondSum, count } of spectrum) {
      const weight = count * Math.exp(coupling * bondSum + field * spinSum - shift);
      normalizer += weight;
      spinMoment += spinSum * weight;
      bondMoment += bondSum * weight;
    }
    return Object.freeze({
      magnetization: field === 0 ? 0 : spinMoment / (size * normalizer),
      bondMean: bondMoment / (2 * size * normalizer),
    });
  }

  function flipProbability(delta, method) {
    if (method === 'metropolis') return 0.5 * Math.exp(-Math.max(0, delta));
    if (method === 'gibbs') return 1 / (1 + Math.exp(delta));
    throw new RangeError('Escolha Metropolis ou Gibbs.');
  }

  function createRun(coupling, field, method) {
    const spins = new Int8Array(size).fill(1);
    let randomState = seed;
    let sweeps = 0;
    let spinTotal = 0;
    let bondTotal = 0;

    function uniform() {
      randomState ^= randomState << 13;
      randomState ^= randomState >>> 17;
      randomState ^= randomState << 5;
      return (randomState >>> 0) / 2 ** 32;
    }

    function snapshot() {
      return Object.freeze({
        sweeps,
        spins: Object.freeze([...spins]),
        magnetization: sweeps ? spinTotal / (size * sweeps) : null,
        bondMean: sweeps ? bondTotal / (2 * size * sweeps) : null,
      });
    }

    function sweep() {
      for (let trial = 0; trial < size; trial += 1) {
        const site = Math.floor(size * uniform());
        let localSum = 0;
        for (const neighbour of neighbours[site]) localSum += spins[neighbour];
        const delta = 2 * spins[site] * (coupling * localSum + field);
        if (uniform() < flipProbability(delta, method)) spins[site] *= -1;
      }
      const { spinSum, bondSum } = observe(spins);
      spinTotal += spinSum;
      bondTotal += bondSum;
      sweeps += 1;
      return snapshot();
    }

    return Object.freeze({ snapshot, sweep });
  }

  return Object.freeze({ side, size, exact, createRun, flipProbability });
});
