/* Classificador afim no XOR e diferenciação do grafo escalar do capítulo. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NeuralChapter = api;
})(globalThis, function () {
  'use strict';
  const xor = [
    { x: 0, y: 0, target: 0 }, { x: 1, y: 0, target: 1 },
    { x: 0, y: 1, target: 1 }, { x: 1, y: 1, target: 0 },
  ];

  function classify(angle, threshold) {
    const radians = angle * Math.PI / 180;
    const normal = [Math.cos(radians), Math.sin(radians)];
    const hits = xor.map(point => {
      const score = normal[0] * point.x + normal[1] * point.y - threshold;
      // Preserve o empate analítico em ângulos cujos senos e cossenos arredondam.
      const prediction = score >= -1e-12 ? 1 : 0;
      return prediction === point.target;
    });
    return { normal, hits, correct: hits.filter(Boolean).length };
  }

  function differentiate(x, y, seed) {
    if (seed !== 'x' && seed !== 'y') throw new RangeError('A semente deve ser x ou y.');
    const u = x * y;
    const v = x + u;
    const values = { x, y, u, v, J: v ** 2 / 2 };

    const tangent = { x: Number(seed === 'x'), y: Number(seed === 'y') };
    tangent.u = y * tangent.x + x * tangent.y;
    tangent.v = tangent.x + tangent.u;
    tangent.J = v * tangent.v;

    const adjoint = { J: 1, v };
    adjoint.u = adjoint.v;
    const xBranches = [adjoint.v, y * adjoint.u];
    adjoint.x = xBranches[0] + xBranches[1];
    adjoint.y = x * adjoint.u;
    return { values, tangent, adjoint, xBranches };
  }

  return Object.freeze({ classify, differentiate });
});
