(() => {
  'use strict';
  const bench = document.getElementById('lab-informacao');
  const model = window.InformationLab;
  if (!bench || !model || !window.katex) return;

  const at = name => bench.querySelector('[data-information-' + name + ']');
  const actual = bench.querySelector('#information-actual');
  const forecast = bench.querySelector('#information-forecast');
  const curve = at('curve');
  const baseline = at('baseline');
  const gap = at('gap');
  const point = at('point');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  const tex = value => rounded.format(value).replace(',', '{,}');
  const x = q => (44 + 354 * q).toFixed(3);
  const y = nats => (166 - 30 * nats).toFixed(3);

  function math(name, source) {
    window.katex.render(source, at(name), { throwOnError: true, strict: 'error', trust: false });
  }

  function drawCurve() {
    const probability = Number(actual.value);
    const coordinates = Array.from({ length: 99 }, (_, index) => {
      const q = (index + 1) / 100;
      return x(q) + ' ' + y(model.binaryLoss(probability, q));
    });
    curve.setAttribute('d', 'M' + coordinates.join('L'));
  }

  function update() {
    const probability = Number(actual.value);
    const prediction = Number(forecast.value);
    const { entropy, crossEntropy, divergence, mutualInformation } = model.frame(probability, prediction);
    const baseY = y(entropy);
    const forecastX = x(prediction);
    const forecastY = y(crossEntropy);
    baseline.setAttribute('y1', baseY);
    baseline.setAttribute('y2', baseY);
    gap.setAttribute('x1', forecastX);
    gap.setAttribute('x2', forecastX);
    gap.setAttribute('y1', baseY);
    gap.setAttribute('y2', forecastY);
    point.setAttribute('cx', forecastX);
    point.setAttribute('cy', forecastY);

    actual.setAttribute('aria-valuetext', rounded.format(probability));
    forecast.setAttribute('aria-valuetext', rounded.format(prediction));
    math('actual', '\\varepsilon=' + tex(probability));
    math('forecast', 'q=' + tex(prediction));
    math('entropy', 'H(X\\mid Y)' + (probability === 0 ? '=0' : '\\approx ' + tex(entropy)));
    math('mutual', 'I(X;Y)' + (probability === 0.5 ? '=0' : '\\approx ' + tex(mutualInformation)));
    math('cross', 'C_\\varepsilon(q)\\approx ' + tex(crossEntropy));
    math('divergence', 'D' + (prediction === probability ? '=0' : '\\approx ' + tex(divergence)));
  }

  actual.addEventListener('input', () => {
    drawCurve();
    update();
  });
  forecast.addEventListener('input', update);
  drawCurve();
  update();
  at('interactive').hidden = false;
})();
