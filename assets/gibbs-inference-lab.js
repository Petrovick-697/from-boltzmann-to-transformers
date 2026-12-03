(() => {
  'use strict';
  const bench = document.getElementById('lab-principios-variacionais');
  const model = window.GibbsInferenceLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#gibbs-inference-particles');
  const physicalBars = bench.querySelectorAll('[data-gibbs-inference-bar="physical"]');
  const inferredBars = bench.querySelectorAll('[data-gibbs-inference-bar="inferred"]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 5 });
  const tex = value => rounded.format(value).replace(',', '{,}');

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
    const { physical, inferred, mean, entropyGap } = model.frame(particles);
    slider.setAttribute('aria-valuetext', particles + ' partículas no reservatório');
    plot(physicalBars, physical);
    plot(inferredBars, inferred);
    math('count', 'N_R=' + particles);
    math('mean', particles === model.min ? 'U/\\varepsilon=\\frac15' : 'U/\\varepsilon\\approx ' + tex(mean));
    math('gap', '\\Delta S/k_{\\mathrm B}\\approx ' + tex(entropyGap));
    math('physical', 'p_R(2)' + (physical[2] === 0 ? '=0' : '\\approx ' + tex(physical[2])));
    math('inferred', 'p_J(2)\\approx ' + tex(inferred[2]));
  }

  slider.addEventListener('input', update);
  update();
  at('[data-gibbs-inference-interactive]').hidden = false;
})();
