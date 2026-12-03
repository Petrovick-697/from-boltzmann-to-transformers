(() => {
  'use strict';
  const bench = document.getElementById('lab-aprendizagem');
  const model = window.LearningLab;
  if (!bench || !model || !window.katex) return;

  const at = name => bench.querySelector('[data-learning-' + name + ']');
  const successes = bench.querySelector('#learning-successes');
  const prior = bench.querySelector('#learning-prior');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  const tex = value => rounded.format(value).replace(',', '{,}');
  const x = theta => (44 + 354 * theta).toFixed(3);
  const y = height => (166 - 150 * height).toFixed(3);
  const grid = Array.from({ length: 101 }, (_, index) => index / 100);

  function math(name, source) {
    window.katex.render(source, at(name), { throwOnError: true, strict: 'error', trust: false });
  }

  function draw(name, curve) {
    const gridWithPeak = [...new Set([...grid, curve.peak])].sort((a, b) => a - b);
    const points = gridWithPeak.map(theta => x(theta) + ' ' + y(curve.relativeHeight(theta)));
    at(name).setAttribute('d', 'M' + points.join('L'));
    at(name + '-mode').setAttribute('cx', x(curve.peak));
  }

  const populationX = x(model.population);
  at('population').setAttribute('x1', populationX);
  at('population').setAttribute('x2', populationX);
  successes.max = String(model.sampleSize);
  prior.max = String(model.maxExponent);

  function showFit(name, subscript, curve) {
    const estimate = '\\widehat\\theta_{\\mathrm{' + subscript + '}}';
    math(name, estimate + (curve.peak === 0 || curve.peak === 1 ? '=' : '\\approx ') + tex(curve.peak));
    const risk = Number.isFinite(curve.risk) ? '\\approx ' + tex(curve.risk) : '=+\\infty';
    math(name + '-risk', 'R(' + estimate + ')' + risk);
  }

  function update() {
    const count = Number(successes.value);
    const exponent = Number(prior.value);
    const state = model.fit(count, exponent);
    successes.setAttribute('aria-valuetext', count + ' de ' + model.sampleSize);
    prior.setAttribute('aria-valuetext', String(exponent));
    math('successes', 'k=' + count);
    math('prior', 'r=' + exponent);
    draw('likelihood', state.likelihood);
    draw('posterior', state.posterior);
    showFit('mv', 'MV', state.likelihood);
    showFit('map', 'MAP', state.posterior);
  }

  successes.addEventListener('input', update);
  prior.addEventListener('input', update);
  update();
  at('interactive').hidden = false;
})();
