(() => {
  'use strict';
  const bench = document.getElementById('lab-modelos-de-linguagem');
  const model = window.LanguageModelLab;
  if (!bench || !model || !window.katex) return;

  const temperature = bench.querySelector('#language-temperature');
  const quantile = bench.querySelector('#language-quantile');
  const method = bench.querySelector('#language-method');
  const generate = bench.querySelector('[data-language-generate]');
  const chart = bench.querySelector('[data-language-distribution]');
  const massReading = bench.querySelector('[data-language-mass-reading]');
  const description = bench.querySelector('#language-probability-description');
  const status = bench.querySelector('[role="status"]');
  const bars = {
    tempered: bench.querySelectorAll('[data-language-bar="tempered"]'),
    sampling: bench.querySelectorAll('[data-language-bar="sampling"]'),
  };
  const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5, useGrouping: false });
  const defaultQuantiles = [0.70, 0.90, 0];
  const tokenNames = ['A', 'B', 'C', 'fim'];
  let prefix = [];
  let finished = false;
  let distribution;

  function display(name, formula) {
    window.katex.render(formula, bench.querySelector('[data-language-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function updateRange(name, control) {
    const value = format.format(Number(control.value));
    bench.querySelector('[data-language-' + name + ']').textContent = value;
    control.setAttribute('aria-valuetext', value);
  }

  function plot(elements, probabilities) {
    for (const [index, probability] of probabilities.entries()) {
      const height = 150 * probability;
      elements[index].setAttribute('height', String(height));
      elements[index].setAttribute('y', String(166 - height));
    }
  }

  function describe(probabilities) {
    return probabilities.map((value, index) => tokenNames[index] + ' ' + format.format(value)).join(', ');
  }

  function update() {
    updateRange('temperature', temperature);
    updateRange('quantile', quantile);
    const tokens = prefix.map(token => model.vocabulary[token]);
    if (finished) tokens.push(model.vocabulary[model.eos]);
    display('prefix', tokens.length ? tokens.map(token => '\\mathrm{' + token + '}').join('\\,') : '\\varnothing');
    chart.hidden = finished;
    massReading.hidden = finished;
    quantile.disabled = finished;
    generate.disabled = finished;
    if (finished) return;

    distribution = model.frame(prefix, Number(temperature.value), method.value, Number(quantile.value));
    plot(bars.tempered, distribution.tempered);
    plot(bars.sampling, distribution.sampling);
    description.textContent = 'Probabilidades arredondadas. Antes do corte: ' + describe(distribution.tempered)
      + '. Lei de amostragem: ' + describe(distribution.sampling) + '.';
    const mass = format.format(distribution.retained).replace(',', '{,}');
    display('mass', '\\mu' + (distribution.retained === 1 ? '=1' : '\\approx ' + mass));
  }

  function reset() {
    prefix = [];
    finished = false;
    quantile.value = defaultQuantiles[0];
    update();
    status.textContent = 'Sequência reiniciada.';
  }

  function step() {
    const token = distribution.next;
    finished = token === model.eos;
    if (!finished) {
      prefix.push(token);
      quantile.value = defaultQuantiles[prefix.length];
    }
    update();
    status.textContent = finished ? 'Fim da sequência.' : 'Token gerado: ' + model.vocabulary[token] + '.';
  }

  temperature.addEventListener('input', reset);
  method.addEventListener('change', reset);
  quantile.addEventListener('input', update);
  generate.addEventListener('click', step);
  bench.querySelector('[data-language-reset]').addEventListener('click', reset);
  update();
  bench.querySelector('[data-language-interactive]').hidden = false;
})();
