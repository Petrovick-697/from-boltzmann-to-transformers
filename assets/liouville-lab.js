(() => {
  'use strict';
  const bench = document.getElementById('lab-liouville');
  const model = window.LiouvilleLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#liouville-time');
  const movingPartition = at('#liouville-moving-partition');
  const sector = at('[data-liouville-sector]');
  const partition = at('[data-liouville-partition]');
  const cellLabels = bench.querySelectorAll('[data-liouville-cell]');
  const { steps, subdivisions, frame } = model;
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const fraction = count => {
    if (count === 0) return '0';
    if (count === subdivisions) return '1';
    return count === subdivisions / 2 ? '\\frac12' : '\\frac{' + count + '}{' + subdivisions + '}';
  };
  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  cellLabels.forEach((label, index) => math(label, 'C_' + index));
  slider.max = String(steps);
  math(at('[data-phase-axis="q"]'), 'q');
  math(at('[data-phase-axis="p"]'), 'p');
  math(at('[data-liouville-fine]'), 'S_{\\mathrm{fino}}/k_{\\mathrm B}=-\\ln 4');

  function update() {
    const step = Number(slider.value);
    const partitionStep = movingPartition.checked ? step : 0;
    const { weights, measuredEntropy } = frame(step, partitionStep);
    sector.setAttribute('transform', 'rotate(' + (360 * step / steps) + ')');
    partition.setAttribute('transform', 'rotate(' + (360 * partitionStep / steps) + ')');
    cellLabels.forEach((label, index) => {
      const angle = 2 * Math.PI * (partitionStep / steps + (index + 0.5) / weights.length);
      const radiusPercent = 27;
      label.style.left = (50 + radiusPercent * Math.cos(angle)) + '%';
      label.style.top = (50 + radiusPercent * Math.sin(angle)) + '%';
    });
    slider.setAttribute('aria-valuetext', step + ' de ' + steps + ' partes da volta');
    math(at('[data-liouville-time]'), 't/T=\\frac{' + step + '}{' + steps + '}');
    math(at('[data-liouville-weights]'), '(p_0,p_1,p_2,p_3)=(' + weights.map(fraction).join(',') + ')');
    const largest = Math.max(...weights);
    const reading = largest === subdivisions ? '=-\\ln 4'
      : largest === subdivisions / 2 ? '=-\\ln 2'
      : '\\approx ' + rounded.format(measuredEntropy).replace(',', '{,}');
    const partitionSymbol = movingPartition.checked ? '\\mathcal P_t' : '\\mathcal P';
    math(at('[data-liouville-measured]'), 'S_{' + partitionSymbol + '}/k_{\\mathrm B}' + reading);
  }

  slider.addEventListener('input', update);
  movingPartition.addEventListener('change', update);
  at('[data-liouville-eighth]').addEventListener('click', () => {
    slider.value = String(steps / 8);
    update();
  });
  update();
  at('[data-liouville-interactive]').hidden = false;
})();
