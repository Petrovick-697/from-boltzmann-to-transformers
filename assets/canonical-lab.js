(() => {
  'use strict';
  const bench = document.getElementById('lab-canonico');
  const model = window.CanonicalLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#canonical-particles');
  const finiteBars = bench.querySelectorAll('[data-canonical-bar="finite"]');
  const limitBars = bench.querySelectorAll('[data-canonical-bar="limit"]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });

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
    const reading = probability === 0 ? '=0' : '\\approx ' + rounded.format(probability).replace(',', '{,}');
    math(selector, 'P(H_S=2\\varepsilon)' + reading);
  }

  slider.min = String(model.min);
  slider.max = String(model.max);
  slider.step = String(model.step);
  math('[data-canonical-beta]', '\\beta\\varepsilon=1');

  function update() {
    const particles = Number(slider.value);
    const { capacity, finite, limit } = model.frame(particles);
    slider.setAttribute('aria-valuetext', particles + ' partículas no reservatório');
    math('[data-canonical-count]', 'N_R=' + particles);
    math('[data-canonical-total]', 'U/\\varepsilon=' + capacity);
    plot(finiteBars, finite);
    plot(limitBars, limit);
    showProbability('[data-canonical-finite]', finite[2]);
    showProbability('[data-canonical-limit]', limit[2]);
  }

  slider.addEventListener('input', update);
  update();
  at('[data-canonical-interactive]').hidden = false;
})();
