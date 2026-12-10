(() => {
  'use strict';
  const bench = document.getElementById('lab-principios-variacionais');
  const model = window.GibbsInferenceLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#gibbs-inference-particles');
  const supportSelect = at('#gibbs-inference-support');
  const physicalBars = bench.querySelectorAll('[data-gibbs-inference-bar="physical"]');
  const inferredBars = bench.querySelectorAll('[data-gibbs-inference-bar="inferred"]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 5 });
  const tex = value => rounded.format(value).replace(',', '{,}');
  const reading = (symbol, value) => symbol + (value === 0 || value === 1 ? '=' : '\\approx ') + tex(value);

  function math(name, source) {
    window.katex.render(source, at('[data-gibbs-inference-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function plot(bars, probabilities) {
    for (const [index, probability] of probabilities.entries()) {
      const height = 150 * probability;
      bars[index].setAttribute('y', String(166 - height));
      bars[index].setAttribute('height', String(height));
    }
  }

  slider.min = String(model.min);
  slider.max = String(model.max);
  slider.step = String(model.step);

  function update() {
    const particles = Number(slider.value);
    const { physical, inferred, mean, entropyGap, physicalRatio, inferredRatio } =
      model.frame(particles, supportSelect.value === 'accessible');
    slider.setAttribute('aria-valuetext', particles + ' partículas no reservatório');
    plot(physicalBars, physical);
    plot(inferredBars, inferred);
    math('count', 'N_R=' + particles);
    math('mean', particles === model.min ? 'U/\\varepsilon=\\frac15' : 'U/\\varepsilon\\approx ' + tex(mean));
    math('gap', reading('\\Delta S/k_{\\mathrm B}', entropyGap));
    math('physical', reading('p_R(2)', physical[2]));
    math('inferred', reading('p_J(2)', inferred[2]));
    math('ratio', reading('R(p_R)', physicalRatio) + '\\qquad ' + reading('R(p_J)', inferredRatio));
  }

  slider.addEventListener('input', update);
  supportSelect.addEventListener('change', update);
  math('variable', 'E/\\varepsilon');
  update();
  at('[data-gibbs-inference-interactive]').hidden = false;
})();
