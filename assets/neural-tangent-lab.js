(() => {
  'use strict';
  const bench = document.getElementById('lab-linearizacao-redes');
  const model = window.NeuralTangentLab;
  if (!bench || !model || !window.katex) return;

  const width = bench.querySelector('#ntk-width');
  const seed = bench.querySelector('#ntk-seed');
  const step = bench.querySelector('#ntk-step');
  const description = bench.querySelector('#ntk-loss-description');
  const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5, useGrouping: false });
  let run;

  function show(name, symbol, value) {
    const number = format.format(value).replace(',', '{,}');
    const formula = symbol + (value === 0 ? '=0' : '\\approx ' + number);
    window.katex.render(formula, bench.querySelector('[data-ntk-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function render() {
    const k = Number(step.value);
    const frames = run.frames.slice(0, k + 1);
    const current = frames.at(-1);
    const initialLoss = frames[0].loss;
    const x = index => 50 + 341 * index / model.settings.steps;
    const y = value => 168 - 144 * value / initialLoss;
    for (const field of ['loss', 'linearLoss']) {
      bench.querySelector('[data-ntk-line="' + field + '"]').setAttribute('points',
        frames.map((value, i) => x(i) + ',' + y(value[field])).join(' '));
      const marker = bench.querySelector('[data-ntk-point="' + field + '"]');
      marker.setAttribute('cx', x(k));
      marker.setAttribute('cy', y(current[field]));
    }
    description.textContent = 'Passo ' + k + '. Rede: ' + format.format(current.loss / initialLoss)
      + '. Linearização: ' + format.format(current.linearLoss / initialLoss) + '.';
    bench.querySelector('[data-ntk-step]').textContent = String(k);
    show('initial', 'd_{\\mathrm{ini}}', run.initialError);
    show('drift', 'd_{' + k + '}', current.drift);
    show('gap', 'e_{' + k + '}', current.gap);
  }

  function train() {
    run = model.trajectory(Number(width.value), Number(seed.value));
    render();
  }

  width.addEventListener('change', train);
  seed.addEventListener('change', train);
  step.addEventListener('input', render);
  train();
  bench.querySelector('[data-ntk-interactive]').hidden = false;
})();
