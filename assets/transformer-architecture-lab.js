(() => {
  'use strict';
  const bench = document.getElementById('lab-arquitetura-transformer');
  const model = window.TransformerArchitecture;
  if (!bench || !model || !window.katex) return;

  const positionSelect = bench.querySelector('#transformer-position');
  const orderSelect = bench.querySelector('#transformer-order');
  const firstBars = bench.querySelectorAll('[data-transformer-bar="first"]');
  const secondBars = bench.querySelectorAll('[data-transformer-bar="second"]');
  const description = bench.querySelector('#transformer-probability-description');
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5, useGrouping: false });
  const coordinates = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3, useGrouping: false });
  const decimal = (value, format = rounded) => format.format(value).replace(',', '{,}');
  const vector = values => '\\bigl(' + values.map(value => decimal(value, coordinates)).join(',\\,') + '\\bigr)';

  function display(name, formula) {
    window.katex.render(formula, bench.querySelector('[data-transformer-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function plot(bars, probabilities) {
    for (const [index, probability] of probabilities.entries()) {
      const height = 150 * probability;
      bars[index].setAttribute('height', String(height));
      bars[index].setAttribute('y', String(166 - height));
    }
  }

  function describe(probabilities) {
    return probabilities.map((value, index) => 'ABCD'[index] + ' ' + rounded.format(value)).join(', ');
  }

  function update() {
    const position = Number(positionSelect.value);
    const { first, second, distance } = model.frame(position, orderSelect.value);
    plot(firstBars, first.probabilities);
    plot(secondBars, second.probabilities);
    description.textContent = 'Posição ' + position + '. Probabilidades arredondadas. ABC: '
      + describe(first.probabilities) + '. ABD: ' + describe(second.probabilities) + '.';
    display('weights', 'a_{' + position + ',:}\\approx ' + vector(first.weights));
    display('after-attention', 'y_' + position + '\\approx ' + vector(first.afterAttention));
    display('hidden', 'h_' + position + '\\approx ' + vector(first.hidden));
    display('logits', 'z_' + position + '\\approx ' + vector(first.logits));
    display('distance', '\\operatorname{TV}' + (distance === 0 ? '=0' : '\\approx ' + decimal(distance)));
  }

  positionSelect.addEventListener('change', update);
  orderSelect.addEventListener('change', update);
  update();
  bench.querySelector('[data-transformer-interactive]').hidden = false;
})();
