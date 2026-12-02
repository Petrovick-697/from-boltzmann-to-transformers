(() => {
  'use strict';
  const bench = document.getElementById('lab-liouville');
  const model = window.LiouvilleLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#liouville-time');
  const { steps, subdivisions, frame } = model;
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const fraction = count => {
    if (count === 0) return '0';
    if (count === subdivisions) return '1';
    return count === subdivisions / 2 ? '\\frac12' : '\\frac{' + count + '}{' + subdivisions + '}';
  };
  function math(selector, source) {
    window.katex.render(source, at(selector), { throwOnError: true, strict: 'error', trust: false });
  }

  slider.max = String(steps);
  math('[data-phase-axis="q"]', 'q');
  math('[data-phase-axis="p"]', 'p');
  math('[data-liouville-fine]', 'S_{\\mathrm{fino}}/k_{\\mathrm B}=-\\ln 4');

  function update() {
    const step = Number(slider.value);
    const { weights, measuredEntropy } = frame(step);
    const angle = 360 * step / steps;
    at('[data-liouville-sector]').setAttribute('transform', 'rotate(' + angle + ')');
    slider.setAttribute('aria-valuetext', step + ' de ' + steps + ' partes da volta');
    math('[data-liouville-time]', 't/T=\\frac{' + step + '}{' + steps + '}');
    math('[data-liouville-weights]', '(p_0,p_1,p_2,p_3)=(' + weights.map(fraction).join(',') + ')');
    const remainder = step % subdivisions;
    const reading = remainder === 0 ? '=-\\ln 4'
      : remainder === subdivisions / 2 ? '=-\\ln 2'
      : '\\approx ' + rounded.format(measuredEntropy).replace(',', '{,}');
    math('[data-liouville-measured]', 'S_{\\mathcal P}/k_{\\mathrm B}' + reading);
  }

  slider.addEventListener('input', update);
  at('[data-liouville-eighth]').addEventListener('click', () => {
    slider.value = String(steps / 8);
    update();
  });
  update();
  at('[data-liouville-interactive]').hidden = false;
})();
