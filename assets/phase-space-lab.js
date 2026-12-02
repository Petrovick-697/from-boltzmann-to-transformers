(() => {
  'use strict';
  const bench = document.getElementById('lab-fases');
  const model = window.PhaseSpaceLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#phase-time');
  const liveContour = at('[data-phase-contour]');
  const { steps, initial } = model;
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const texNumber = number => rounded.format(number === 0 ? 0 : number).replace(',', '{,}');
  const texPair = pair => '(' + pair.map(texNumber).join(',\\,') + ')';

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function place(node, [q, p]) {
    node.setAttribute('cx', String(q));
    node.setAttribute('cy', String(-p));
  }

  slider.max = String(steps);
  for (const ellipse of [liveContour, at('[data-phase-initial]')]) {
    place(ellipse, [initial.meanQ, 0]);
    ellipse.setAttribute('rx', String(2 * initial.sigmaQ));
    ellipse.setAttribute('ry', String(2 * initial.sigmaP));
  }
  at('[data-phase-orbit]').setAttribute('r', String(initial.stateQ));
  math(at('[data-phase-axis="q"]'), 'Q');
  math(at('[data-phase-axis="p"]'), 'P');
  math(at('[data-phase-energy]'), 'H/E_a=\\frac94');

  function update() {
    const step = Number(slider.value);
    const { mean, state, varianceQ, covarianceQP } = model.frame(step);
    // No SVG, o eixo vertical aponta para baixo. A rotação positiva segue o relógio.
    place(liveContour, mean);
    liveContour.setAttribute('transform', 'rotate(' + 360 * step / steps + ' ' + mean[0] + ' ' + -mean[1] + ')');
    place(at('[data-phase-mean]'), mean);
    place(at('[data-phase-state]'), state);
    slider.setAttribute('aria-valuetext', step + ' de ' + steps + ' partes do período');
    math(at('[data-phase-time]'), 't/T=\\frac{' + step + '}{' + steps + '}');
    math(at('[data-phase-point]'), '(Q,P)\\approx' + texPair(state));
    math(at('[data-phase-center]'), '(\\mathbb{E}[Q],\\mathbb{E}[P])\\approx' + texPair(mean));
    math(at('[data-phase-variance]'), '\\operatorname{Var}(Q)\\approx ' + texNumber(varianceQ));
    math(at('[data-phase-covariance]'), '\\operatorname{Cov}(Q,P)\\approx ' + texNumber(covarianceQP));
  }

  slider.addEventListener('input', update);
  at('[data-phase-quarter]').addEventListener('click', () => {
    slider.value = String(steps / 4);
    update();
  });
  update();
  at('[data-phase-interactive]').hidden = false;
})();
