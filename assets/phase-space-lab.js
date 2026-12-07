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
  for (const ellipse of bench.querySelectorAll('[data-phase-contour], [data-phase-initial]')) {
    place(ellipse, [initial.meanQ, 0]);
    ellipse.setAttribute('rx', String(2 * initial.sigmaQ));
    ellipse.setAttribute('ry', String(2 * initial.sigmaP));
  }
  at('[data-phase-orbit]').setAttribute('r', String(initial.stateQ));
  math(at('[data-phase-axis="q"]'), 'Q');
  math(at('[data-phase-axis="p"]'), 'P');
  math(at('[data-phase-axis="q0"]'), 'Q_0');
  math(at('[data-phase-axis="p0"]'), 'P_0');
  math(at('[data-phase-energy]'), 'H/E_a=\\frac94');

  function update() {
    const step = Number(slider.value);
    const { mean, state, varianceQ, covarianceQP, rightProbability } = model.frame(step);
    const angle = 360 * step / steps;
    // No SVG a rotação positiva é horária. A preimagem usa a rotação inversa.
    place(liveContour, mean);
    liveContour.setAttribute('transform', 'rotate(' + angle + ' ' + mean[0] + ' ' + -mean[1] + ')');
    at('[data-phase-preimage]').setAttribute('transform', 'rotate(' + -angle + ')');
    place(at('[data-phase-mean]'), mean);
    place(at('[data-phase-state]'), state);
    slider.setAttribute('aria-valuetext', step + ' de ' + steps + ' partes do período');
    math(at('[data-phase-time]'), 't/T=\\frac{' + step + '}{' + steps + '}');
    math(at('[data-phase-point]'), '(Q,P)\\approx' + texPair(state));
    math(at('[data-phase-center]'), '(\\mathbb{E}[Q],\\mathbb{E}[P])\\approx' + texPair(mean));
    math(at('[data-phase-variance]'), '\\operatorname{Var}(Q)\\approx ' + texNumber(varianceQ));
    math(at('[data-phase-covariance]'), '\\operatorname{Cov}(Q,P)\\approx ' + texNumber(covarianceQP));
    math(at('[data-phase-right-probability]'),
      '\\mathbb{P}(Q>0)\\approx ' + texNumber(100 * rightProbability) + '\\,\\%');
  }

  slider.addEventListener('input', update);
  at('[data-phase-quarter]').addEventListener('click', () => {
    slider.value = String(steps / 4);
    update();
  });
  update();
  at('[data-phase-interactive]').hidden = false;
})();
