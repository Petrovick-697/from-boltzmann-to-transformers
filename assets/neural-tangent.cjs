/* Rede senoidal de duas entradas e a sua linearização no ponto inicial. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NeuralTangentLab = api;
})(globalThis, function () {
  'use strict';

  const settings = Object.freeze({
    widths: Object.freeze([8, 32, 128, 512]),
    seeds: Object.freeze([7, 30, 67]),
    steps: 160,
    rate: 0.05,
  });
  const inputs = Object.freeze([Object.freeze([1, 0]), Object.freeze([0.5, Math.sqrt(3) / 2])]);
  const targets = Object.freeze([1, -1]);
  const rho = (3 * Math.exp(-0.5) - Math.exp(-1.5)) / 4;
  const limitKernel = Object.freeze([Object.freeze([1, rho]), Object.freeze([rho, 1])]);

  function normalStream(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
      throw new RangeError('A semente deve ser um inteiro sem sinal de 32 bits.');
    }
    let state = seed;
    function uniform() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return (state + 1) / (2 ** 32 + 1);
    }
    return () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
  }

  function initialize(width, seed) {
    if (!settings.widths.includes(width)) throw new RangeError('Largura fora do domínio da bancada.');
    const normal = normalStream(seed);
    return Array.from({ length: width }, () => [normal(), normal(), normal()]);
  }

  function read(neurons) {
    let first = 0;
    let second = 0;
    let k00 = 0;
    let k01 = 0;
    let k11 = 0;
    const features = neurons.map(([a, w0, w1]) => {
      const projection = w0 * inputs[1][0] + w1 * inputs[1][1];
      const s0 = Math.sin(w0);
      const s1 = Math.sin(projection);
      const c0 = Math.cos(w0);
      const c1 = Math.cos(projection);
      first += a * s0;
      second += a * s1;
      k00 += s0 ** 2 + a ** 2 * c0 ** 2;
      k01 += s0 * s1 + a ** 2 * c0 * c1 * inputs[1][0];
      k11 += s1 ** 2 + a ** 2 * c1 ** 2;
      return [s0, s1, c0, c1];
    });
    const n = neurons.length;
    return {
      output: [first / Math.sqrt(n), second / Math.sqrt(n)],
      kernel: [[k00 / n, k01 / n], [k01 / n, k11 / n]],
      features,
    };
  }

  function update(neurons, features, residual) {
    const scale = settings.rate / Math.sqrt(neurons.length);
    const [r0, r1] = residual;
    return neurons.map(([a, w0, w1], index) => {
      const [s0, s1, c0, c1] = features[index];
      const first = r0 * c0;
      const second = r1 * c1;
      return [
        a - scale * (r0 * s0 + r1 * s1),
        w0 - scale * a * (first + inputs[1][0] * second),
        w1 - scale * a * inputs[1][1] * second,
      ];
    });
  }

  function distance(first, second) {
    return Math.hypot(...first.map((value, index) => value - second[index]));
  }

  function loss(residual) {
    return (residual[0] ** 2 + residual[1] ** 2) / 2;
  }

  function trajectory(width, seed) {
    let neurons = initialize(width, seed);
    let state = read(neurons);
    const initialKernel = state.kernel;
    const initialError = distance(initialKernel.flat(), limitKernel.flat());
    let linear = state.output.slice();
    const frames = [];

    for (let step = 0; step <= settings.steps; step++) {
      const residual = state.output.map((value, i) => value - targets[i]);
      const linearResidual = linear.map((value, i) => value - targets[i]);
      frames.push({
        output: state.output, linear,
        loss: loss(residual), linearLoss: loss(linearResidual),
        drift: distance(state.kernel.flat(), initialKernel.flat()),
        gap: distance(state.output, linear),
      });
      if (step === settings.steps) break;
      neurons = update(neurons, state.features, residual);
      state = read(neurons);
      linear = linear.map((value, i) =>
        value - settings.rate * (initialKernel[i][0] * linearResidual[0] + initialKernel[i][1] * linearResidual[1])
      );
    }
    return { initialKernel, initialError, frames };
  }

  return Object.freeze({ settings, inputs, targets, limitKernel, initialize, trajectory });
});
