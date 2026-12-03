(() => {
  'use strict';
  const bench = document.getElementById('lab-microcanonico');
  const model = window.MicrocanonicalLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#microcanonical-particles');
  const curve = at('[data-microcanonical-profile]');
  const marker = at('[data-microcanonical-mode-dot]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  const texNumber = number => rounded.format(number).replace(',', '{,}');
  const xCoordinate = x => 28 + 374 * x;

  function math(selector, source) {
    window.katex.render(source, at(selector), { throwOnError: true, strict: 'error', trust: false });
  }

  slider.min = String(model.min);
  slider.max = String(model.max);

  function update() {
    const { particlesA, particlesB, mode, variance, profile } = model.frame(Number(slider.value));
    const fractions = Array.from({ length: 241 }, (_, index) => index / 240);
    fractions.push(mode);
    fractions.sort((left, right) => left - right);
    const coordinates = fractions.map(x => {
      const y = 146 - 130 * profile(x);
      return xCoordinate(x).toFixed(3) + ' ' + y.toFixed(3);
    });
    curve.setAttribute('d', 'M' + coordinates.join('L'));
    marker.setAttribute('cx', xCoordinate(mode).toFixed(3));
    slider.setAttribute('aria-valuetext', particlesA + ' partículas no gás A');
    math('[data-microcanonical-count]', 'N_A=' + particlesA);
    math('[data-microcanonical-particles-actual]', '(N_A,N_B)=(' + particlesA + ',' + particlesB + ')');
    math('[data-microcanonical-mode]', 'x_{\\mathrm{mod}}\\approx ' + texNumber(mode));
    math('[data-microcanonical-mean]', '\\bar x=\\frac14');
    math('[data-microcanonical-variance]', '\\operatorname{Var}(x)\\approx ' + texNumber(variance));
  }

  slider.addEventListener('input', update);
  update();
  at('[data-microcanonical-interactive]').hidden = false;
})();
