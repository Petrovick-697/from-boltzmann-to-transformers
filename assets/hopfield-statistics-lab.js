(() => {
  'use strict';
  const model = window.HopfieldStatistics;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-sinal-ruido-hopfield [data-hopfield-statistics]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-stat-' + key + ']');
  const neurons = panel.querySelector('#hopfield-stat-neurons');
  const memories = panel.querySelector('#hopfield-stat-memories');
  const flips = panel.querySelector('#hopfield-stat-flips');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const percentage = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const tex = (value, formatter = decimal) => formatter.format(value).replace(',', '{,}');
  const math = (key, source) => {
    window.katex.render(source, node(key), { throwOnError: true, strict: 'error', trust: false });
  };

  const plotX = fraction => 54 + 568 * fraction;
  const plotY = probability => 166 - 264 * probability;
  let current;

  function selectPoint() {
    const k = Number(flips.value);
    const point = current.points[k];
    node('point').setAttribute('cx', plotX(point.fraction));
    node('point').setAttribute('cy', plotY(point.error));
    math('flips', 'k=' + k);
    math('overlap', 'm_\\nu' + (Number.isInteger(point.overlap) ? '=' : '\\approx ') + tex(point.overlap));
    if (point.error === 0) {
      math('error', 'p_{\\mathrm{erro}}=0');
    } else if (point.error < 0.0001) {
      math('error', 'p_{\\mathrm{erro}}<0{,}01\\,\\%');
    } else {
      math('error', 'p_{\\mathrm{erro}}\\approx ' + tex(100 * point.error, percentage) + '\\,\\%');
    }
  }

  function updateProfile() {
    const n = Number(neurons.value);
    const p = Number(memories.value);
    current = model.profile(n, p);
    flips.max = String(current.points.length - 1);
    node('curve').setAttribute('points', current.points.map(point =>
      plotX(point.fraction) + ',' + plotY(point.error)).join(' '));
    math('neurons', 'N=' + n);
    math('memories', 'P=' + p + ',\\quad P/N\\approx ' + tex(p / n));
    math('deviation', current.deviation === 0 ? '\\sigma_\\eta=0' : '\\sigma_\\eta\\approx ' + tex(current.deviation));
    selectPoint();
  }

  neurons.addEventListener('input', updateProfile);
  memories.addEventListener('input', updateProfile);
  flips.addEventListener('input', selectPoint);
  updateProfile();
  panel.hidden = false;
})();
