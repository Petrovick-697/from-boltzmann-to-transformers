/* Magnetização da cadeia ferromagnética infinita e da lei de produto de grau dois. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IsingLab = api;
})(globalThis, function () {
  'use strict';
  const min = 0;
  const max = 1.2;
  const step = 0.05;

  function chainMagnetization(coupling, field) {
    const sinhField = Math.sinh(field);
    return sinhField / Math.hypot(sinhField, Math.exp(-2 * coupling));
  }

  function meanFieldMagnetization(coupling, field) {
    // A bancada usa campo não negativo. Em zero, escolhe o limite pela direita.
    const alpha = 2 * coupling;
    if (field === 0 && alpha <= 1) return 0;
    let low = 0;
    let high = 1;
    for (let iteration = 0; iteration < 52; iteration += 1) {
      const middle = (low + high) / 2;
      const derivative = Math.atanh(middle) - alpha * middle - field;
      if (derivative > 0) high = middle;
      else low = middle;
    }
    return (low + high) / 2;
  }

  return Object.freeze({ min, max, step, chainMagnetization, meanFieldMagnetization });
});
