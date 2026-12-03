(() => {
  'use strict';
  const bench = document.getElementById('lab-particao');
  const model = window.PartitionLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const couplingInput = at('#partition-coupling');
  const fieldInput = at('#partition-field');
  const curve = at('[data-partition-curve]');
  const tangent = at('[data-partition-tangent]');
  const point = at('[data-partition-point]');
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
    const path = Array.from({ length: 161 }, (_, index) => {
      const b = model.min + (model.max - model.min) * index / 160;
      const { mean } = model.frame(coupling, b);
      return x(b).toFixed(3) + ' ' + y(mean).toFixed(3);
    });
    curve.setAttribute('d', 'M' + path.join('L'));
  }

  function update() {
    const coupling = Number(couplingInput.value);
    const field = Number(fieldInput.value);
    const { mean, covariance } = model.frame(coupling, field);
    const left = Math.max(model.min, field - 0.55);
    const right = Math.min(model.max, field + 0.55);
    tangent.setAttribute('x1', x(left));
    tangent.setAttribute('y1', y(mean + covariance * (left - field)));
    tangent.setAttribute('x2', x(right));
    tangent.setAttribute('y2', y(mean + covariance * (right - field)));
    point.setAttribute('cx', x(field));
    point.setAttribute('cy', y(mean));
    couplingInput.setAttribute('aria-valuetext', 'Acoplamento ' + decimal(coupling));
    fieldInput.setAttribute('aria-valuetext', 'Campo ' + decimal(field));
    math('[data-partition-coupling]', 'K=' + tex(coupling));
    math('[data-partition-field]', 'b=' + tex(field));
    math('[data-partition-mean]', 'm_1\\approx ' + tex(mean));
    math('[data-partition-covariance]', '\\operatorname{Cov}(s_1,s_2)\\approx ' + tex(covariance));
  }

  for (const input of [couplingInput, fieldInput]) {
    input.min = String(model.min);
    input.max = String(model.max);
    input.step = String(model.step);
  }
  couplingInput.addEventListener('input', () => {
    drawCurve();
    update();
  });
  fieldInput.addEventListener('input', update);
  drawCurve();
  update();
  at('[data-partition-interactive]').hidden = false;
})();
