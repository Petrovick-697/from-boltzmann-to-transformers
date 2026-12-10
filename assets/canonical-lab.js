(() => {
  'use strict';
  const bench = document.getElementById('lab-canonico');
  const model = window.CanonicalLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#canonical-particles');
  const selection = at('#canonical-approximation');
  const finiteBars = bench.querySelectorAll('[data-canonical-bar="finite"]');
  const approximationBars = bench.querySelectorAll('[data-canonical-bar="approximation"]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 5 });
  const texNumber = value => rounded.format(value).replace(',', '{,}');

  function math(selector, source) {
    window.katex.render(source, at(selector), { throwOnError: true, strict: 'error', trust: false });
  }

  function plot(bars, probabilities) {
    for (const [index, probability] of probabilities.entries()) {
      bars[index].setAttribute('y', String(166 - 150 * probability));
      bars[index].setAttribute('height', String(150 * probability));
    }
  }

  function showProbability(selector, probability) {
    const reading = probability === 0 ? '=0' : '\\approx ' + texNumber(probability);
    math(selector, 'P(H_S=2\\varepsilon)' + reading);
  }

  slider.min = String(model.min);
  slider.max = String(model.max);
  slider.step = String(model.step);
  math('[data-canonical-beta]', '\\beta\\varepsilon=1');
  math('[data-canonical-variable]', 'H_S/\\varepsilon');

  function update() {
    const particles = Number(slider.value);
    const state = model.frame(particles);
    const { capacity, finite, distances } = state;
    const method = selection.value;
    const quadratic = method === 'quadratic';
    const prediction = state[method];
    slider.setAttribute('aria-valuetext', particles + ' partículas no reservatório');
    math('[data-canonical-count]', 'N_R=' + particles);
    math('[data-canonical-total]', 'U/\\varepsilon=' + capacity);
    plot(finiteBars, finite);
    plot(approximationBars, prediction);
    at('[data-canonical-legend]').textContent = quadratic ? 'Aproximação quadrática' : 'Lei canônica';
    showProbability('[data-canonical-finite]', finite[2]);
    showProbability('[data-canonical-prediction]', prediction[2]);
    math('[data-canonical-distance]', 'd_{\\mathrm{TV}}(P,Q_' + (quadratic ? 2 : 1) + ')\\approx ' + texNumber(distances[method]));
  }

  slider.addEventListener('input', update);
  selection.addEventListener('change', update);
  update();
  at('[data-canonical-interactive]').hidden = false;
})();
