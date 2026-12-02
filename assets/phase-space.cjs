/* Solução analítica do oscilador em coordenadas adimensionais. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.PhaseSpaceLab = model;
})(globalThis, function () {
  'use strict';

  const steps = 24;
  const initial = Object.freeze({
    meanQ: 1,
    stateQ: 3 / 2,
    sigmaQ: 1 / 2,
    sigmaP: 1 / 4,
  });
  const quarter = steps / 4;
  const cosineAtQuarter = [1, 0, -1, 0];
  const sineAtQuarter = [0, 1, 0, -1];

  function frame(step) {
    if (!Number.isInteger(step) || step < 0 || step > steps) {
      throw new RangeError('O passo deve pertencer ao intervalo de um período.');
    }
    const tau = 2 * Math.PI * step / steps;
    const atQuarter = step % quarter === 0;
    const quadrant = (step / quarter) % 4;
    const c = atQuarter ? cosineAtQuarter[quadrant] : Math.cos(tau);
    const s = atQuarter ? sineAtQuarter[quadrant] : Math.sin(tau);
    return Object.freeze({
      mean: Object.freeze([initial.meanQ * c, initial.meanQ * -s]),
      state: Object.freeze([initial.stateQ * c, initial.stateQ * -s]),
      varianceQ: (initial.sigmaQ * c) ** 2 + (initial.sigmaP * s) ** 2,
      covarianceQP: (initial.sigmaP ** 2 - initial.sigmaQ ** 2) * c * s,
    });
  }

  return Object.freeze({ steps, initial, frame });
});
