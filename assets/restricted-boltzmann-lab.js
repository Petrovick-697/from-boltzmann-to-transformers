(() => {
  'use strict';
  const model = window.RestrictedBoltzmann;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-divergencia-contrastiva [data-rbm-interactive]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-rbm-' + key + ']');
  const data = panel.querySelector('#rbm-data');
  const coupling = panel.querySelector('#rbm-coupling');
  const steps = panel.querySelector('#rbm-steps');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const plotX = count => 56 + 281 * count / Number(steps.max);
  const plotY = frequency => 167 - 140 * frequency;

  function math(key, label, value, exact = false) {
    const number = decimal.format(value).replace(/^-0$/, '0').replace(',', '{,}');
    const relation = exact || value === 0 ? '=' : '\\simeq ';
    window.katex.render(label + relation + number, node(key),
      { throwOnError: true, strict: 'error', trust: false });
  }

  function selectPoint() {
    const r = Number(coupling.value);
    const k = Number(steps.value);
    const result = model.twoSpinExample(Number(data.value), r, k);
    node('point').setAttribute('cx', plotX(k));
    node('point').setAttribute('cy', plotY(result.positiveFrequency));
    coupling.setAttribute('aria-valuetext', decimal.format(r));
    math('coupling', 'r', r, true);
    math('steps', 'k', k, true);
    math('same', '\\Pr(V^{(1)}=V^{(0)})', result.sameSign);
    math('frequency', 'q_k(+1)', result.positiveFrequency);
    math('exact', '\\partial_b\\ell', result.exactGradient, true);
    math('contrastive', '(g_k)_b', result.contrastiveGradient);
  }

  function drawCurve() {
    const a = Number(data.value);
    const r = Number(coupling.value);
    const points = Array.from({ length: Number(steps.max) + 1 }, (_, step) => {
      const { positiveFrequency } = model.twoSpinExample(a, r, step);
      return plotX(step).toFixed(2) + ' ' + plotY(positiveFrequency).toFixed(2);
    });
    node('curve').setAttribute('d', 'M' + points.join('L'));
    selectPoint();
  }

  data.addEventListener('change', drawCurve);
  coupling.addEventListener('input', drawCurve);
  steps.addEventListener('input', selectPoint);
  drawCurve();
  panel.hidden = false;
})();
