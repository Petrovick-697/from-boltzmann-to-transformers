(() => {
  'use strict';
  const bench = document.getElementById('lab-microcanonico');
  const model = window.MicrocanonicalLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const sliderA = at('#microcanonical-particles');
  const sliderB = at('#microcanonical-particles-b');
  const curve = at('[data-microcanonical-profile]');
  const marker = at('[data-microcanonical-mode-dot]');
  const meanLine = at('[data-microcanonical-mean-line]');
  const spread = at('[data-microcanonical-spread]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  const texNumber = number => rounded.format(number).replace(',', '{,}');
  const xCoordinate = x => 28 + 374 * x;

  function math(selector, source) {
    window.katex.render(source, at(selector), { throwOnError: true, strict: 'error', trust: false });
  }

  sliderA.min = sliderB.min = String(model.min);
  sliderA.max = String(model.max);
  sliderB.max = String(model.maxB);
  math('[data-microcanonical-variable]', 'x=E_A/U');

  function update() {
    const { particlesA, particlesB, mode, mean, variance, profile } =
      model.frame(Number(sliderA.value), Number(sliderB.value));
    const fractions = Array.from({ length: 241 }, (_, index) => index / 240);
    fractions.push(mode);
    fractions.sort((left, right) => left - right);
    const coordinates = fractions.map(x => {
      const y = 146 - 130 * profile(x);
      return xCoordinate(x).toFixed(3) + ' ' + y.toFixed(3);
    });
    curve.setAttribute('d', 'M' + coordinates.join('L'));
    marker.setAttribute('cx', xCoordinate(mode).toFixed(3));
    const meanX = xCoordinate(mean).toFixed(3);
    const deviation = Math.sqrt(variance);
    meanLine.setAttribute('x1', meanX);
    meanLine.setAttribute('x2', meanX);
    spread.setAttribute('x', xCoordinate(mean - deviation).toFixed(3));
    spread.setAttribute('width', (xCoordinate(mean + deviation) - xCoordinate(mean - deviation)).toFixed(3));
    sliderA.setAttribute('aria-valuetext', particlesA + ' partículas no gás A');
    sliderB.setAttribute('aria-valuetext', particlesB + ' partículas no gás B');
    math('[data-microcanonical-count-a]', 'N_A=' + particlesA);
    math('[data-microcanonical-count-b]', 'N_B=' + particlesB);
    math('[data-microcanonical-particles-actual]', '(N_A,N_B)=(' + particlesA + ',' + particlesB + ')');
    math('[data-microcanonical-mode]', 'x_{\\mathrm{mod}}\\approx ' + texNumber(mode));
    math('[data-microcanonical-mean]', '\\bar x=\\frac{' + particlesA + '}{' + (particlesA + particlesB) + '}');
    math('[data-microcanonical-variance]', '\\operatorname{Var}(x)\\approx ' + texNumber(variance));
  }

  sliderA.addEventListener('input', update);
  sliderB.addEventListener('input', update);
  update();
  at('[data-microcanonical-interactive]').hidden = false;
})();
