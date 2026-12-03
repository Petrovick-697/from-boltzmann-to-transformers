(() => {
  'use strict';
  const bench = document.getElementById('lab-ising');
  const model = window.IsingLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const slider = at('#ising-coupling');
  const chain = at('[data-ising-chain]');
  const meanField = at('[data-ising-mean-field]');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const tex = value => rounded.format(value).replace(',', '{,}');
  const x = field => 43 + 355 * field;
  const y = magnetization => 167 - 150 * magnetization;

  function math(name, source) {
    window.katex.render(source, at('[data-ising-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function plot(node, coupling, magnetization) {
    const samples = Array.from({ length: 121 }, (_, index) => {
      const field = (index / 120) ** 2;
      return x(field).toFixed(3) + ' ' + y(magnetization(coupling, field)).toFixed(3);
    });
    node.setAttribute('d', 'M' + samples.join('L'));
  }

  slider.min = String(model.min);
  slider.max = String(model.max);
  slider.step = String(model.step);

  function update() {
    const coupling = Number(slider.value);
    const spontaneous = model.meanFieldMagnetization(coupling, 0);
    plot(chain, coupling, model.chainMagnetization);
    plot(meanField, coupling, model.meanFieldMagnetization);
    slider.setAttribute('aria-valuetext', 'Acoplamento ' + rounded.format(coupling));
    math('coupling', 'K=' + tex(coupling));
    math('chain-zero', 'm_\\infty(0^+)=0');
    math('mean-field-zero', 'm_{\\mathrm{CM}}(0^+)' + (spontaneous === 0 ? '=0' : '\\approx ' + tex(spontaneous)));
  }

  slider.addEventListener('input', update);
  update();
  at('[data-ising-interactive]').hidden = false;
})();
