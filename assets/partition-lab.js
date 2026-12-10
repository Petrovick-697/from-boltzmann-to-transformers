(() => {
  'use strict';
  const bench = document.getElementById('lab-particao');
  const model = window.PartitionLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const couplingInput = at('#partition-coupling');
  const fieldInput = at('#partition-field');
  const spinSelect = at('#partition-spin');
  const chart = at('[data-partition-chart]');
  const curveLabel = at('[data-partition-curve-label]');
  const curve = at('[data-partition-curve]');
  const tangent = at('[data-partition-tangent]');
  const point = at('[data-partition-point]');
  const readings = {
    first: { index: 1, label: 'primeiro spin', mean: 'mean', slope: 'covariance' },
    second: { index: 2, label: 'segundo spin', mean: 'meanSecond', slope: 'varianceSecond' }
  };
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const decimal = value => rounded.format(Math.abs(value) < 0.00005 ? 0 : value);
  const tex = value => decimal(value).replace(',', '{,}');
  const x = value => 220 + 90 * value;
  const y = value => 92 - 76 * value;

  function math(selector, source) {
    window.katex.render(source, at(selector), { throwOnError: true, strict: 'error', trust: false });
  }

  function drawCurve() {
    const coupling = Number(couplingInput.value);
    const reading = readings[spinSelect.value];
    const path = Array.from({ length: 161 }, (_, index) => {
      const b = model.min + (model.max - model.min) * index / 160;
      const mean = model.frame(coupling, b)[reading.mean];
      return x(b).toFixed(3) + ' ' + y(mean).toFixed(3);
    });
    curve.setAttribute('d', 'M' + path.join('L'));
    chart.setAttribute('aria-label', 'Média do ' + reading.label
      + ' em função do campo no segundo spin, com tangente no campo selecionado');
    curveLabel.textContent = 'Média do ' + reading.label;
  }

  function update() {
    const coupling = Number(couplingInput.value);
    const field = Number(fieldInput.value);
    const reading = readings[spinSelect.value];
    const state = model.frame(coupling, field);
    const mean = state[reading.mean];
    const slope = state[reading.slope];
    const left = Math.max(model.min, field - 0.55);
    const right = Math.min(model.max, field + 0.55);
    tangent.setAttribute('x1', x(left));
    tangent.setAttribute('y1', y(mean + slope * (left - field)));
    tangent.setAttribute('x2', x(right));
    tangent.setAttribute('y2', y(mean + slope * (right - field)));
    point.setAttribute('cx', x(field));
    point.setAttribute('cy', y(mean));
    couplingInput.setAttribute('aria-valuetext', 'Acoplamento ' + decimal(coupling));
    fieldInput.setAttribute('aria-valuetext', 'Campo ' + decimal(field));
    math('[data-partition-coupling]', 'K=' + tex(coupling));
    math('[data-partition-field]', 'b=' + tex(field));
    math('[data-partition-mean]', 'm_' + reading.index + '\\approx ' + tex(mean));
    math('[data-partition-slope]', '\\partial_b m_' + reading.index
      + '=\\Sigma_{' + reading.index + '2}\\approx ' + tex(slope));
    const { varianceFirst, varianceSecond, covariance } = state;
    math('[data-partition-matrix]', '\\Sigma\\approx\\begin{pmatrix}'
      + tex(varianceFirst) + '&' + tex(covariance) + '\\\\'
      + tex(covariance) + '&' + tex(varianceSecond) + '\\end{pmatrix}');
  }

  function updateCurveAndReading() {
    drawCurve();
    update();
  }

  for (const input of [couplingInput, fieldInput]) {
    input.min = String(model.min);
    input.max = String(model.max);
    input.step = String(model.step);
  }
  couplingInput.addEventListener('input', updateCurveAndReading);
  spinSelect.addEventListener('change', updateCurveAndReading);
  fieldInput.addEventListener('input', update);
  math('[data-partition-variable]', 'b=\\beta h_2');
  updateCurveAndReading();
  at('[data-partition-interactive]').hidden = false;
})();
