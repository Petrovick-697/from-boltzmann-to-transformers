(() => {
  'use strict';
  const model = window.BoltzmannMachine;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-maquina-boltzmann [data-bm-interactive]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-bm-' + key + ']');
  const data = panel.querySelector('#bm-data');
  const coupling = panel.querySelector('#bm-coupling');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const verticalTicks = {
    0.25: [-1, -0.75, -0.5, -0.25, 0],
    0.5: [-0.6, -0.45, -0.3, -0.15, 0],
    0.75: [0, 0.05, 0.1, 0.15],
    1: [0, 0.2, 0.4, 0.6],
  };
  const plotX = r => 56 + 281 * (r + 0.9) / 1.8;
  let plotY;

  function math(key, label, value, exactValue = false) {
    const rounded = decimal.format(value).replace(/^-0$/, '0');
    const relation = exactValue || value === 0 ? '=' : '\\simeq ';
    window.katex.render(label + relation + rounded.replace(',', '{,}'), node(key),
      { throwOnError: true, strict: 'error', trust: false });
  }

  function drawCurve() {
    const a = Number(data.value);
    const ticks = verticalTicks[a];
    const halfStep = (ticks[1] - ticks[0]) / 2;
    const lower = ticks[0] - halfStep;
    const upper = ticks.at(-1) + halfStep;
    plotY = delta => 169 - 150 * (delta - lower) / (upper - lower);
    const labels = ticks.map(tick => {
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', '26');
      label.setAttribute('y', plotY(tick) + 6);
      label.textContent = decimal.format(tick).replace(/^-/, '−');
      return label;
    });
    node('axis-labels').replaceChildren(...labels);
    node('axis-ticks').setAttribute('d', ticks.map(tick => 'M51 ' + plotY(tick) + 'H56').join(' '));
    node('reference').setAttribute('y1', plotY(0));
    node('reference').setAttribute('y2', plotY(0));
    const points = Array.from({ length: 181 }, (_, index) => {
      const r = (index - 90) / 100;
      return plotX(r).toFixed(2) + ' ' + plotY(model.relativeLogLikelihood(a, r)).toFixed(2);
    });
    node('curve').setAttribute('d', 'M' + points.join('L'));
  }

  function selectPoint() {
    const a = Number(data.value);
    const r = Number(coupling.value);
    const result = model.exact(a, r);
    node('point').setAttribute('cx', plotX(r));
    node('point').setAttribute('cy', plotY(model.relativeLogLikelihood(a, r)));
    coupling.setAttribute('aria-valuetext', decimal.format(r));
    math('coupling', 'r', r, true);
    math('alignment', 'A', result.alignment);
    math('gradient', '\\ell\'(u)', result.gradient);
    math('positive', 'M_+', result.positive);
    math('negative', 'M_-', result.negative);
    node('estimates').hidden = true;
  }

  function updateData() {
    drawCurve();
    selectPoint();
  }

  function estimate() {
    const a = Number(data.value);
    const r = Number(coupling.value);
    const negative = model.estimateFreeMoment(r, 128);
    math('estimated-negative', '\\widehat M_-', negative);
    math('estimated-gradient', '\\widehat g', model.exact(a, r).positive - negative);
    node('estimates').hidden = false;
  }

  data.addEventListener('change', updateData);
  coupling.addEventListener('input', selectPoint);
  node('sample').addEventListener('click', estimate);
  updateData();
  panel.hidden = false;
})();
