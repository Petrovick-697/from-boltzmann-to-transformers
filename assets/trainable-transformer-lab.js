(() => {
  'use strict';
  const bench = document.getElementById('lab-transformer-treinavel');
  const model = window.TrainableTransformer;
  const runs = window.TrainableTransformerRuns;
  if (!bench || !model || !runs || !window.katex) return;

  const seed = bench.querySelector('#trainable-seed');
  const checkpoint = bench.querySelector('#trainable-checkpoint');
  const prefix = bench.querySelector('#trainable-prefix');
  const head = bench.querySelector('#trainable-head');
  const mask = bench.querySelector('#trainable-mask');
  const progress = bench.querySelector('[data-trainable-progress]');
  const table = bench.querySelector('.trainable-matrix table');
  const { checkpoints, steps } = model.config;
  const precise = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5, useGrouping: false });
  const compact = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3, useGrouping: false });
  let current;

  function display(name, formula) {
    window.katex.render(formula, bench.querySelector('[data-trainable-' + name + ']'), {
      throwOnError: true, strict: 'error', trust: false,
    });
  }

  function number(value) {
    return precise.format(value).replace(',', '{,}');
  }

  function plot(points) {
    const x = step => 50 + 341 * (step / steps);
    const y = loss => 168 - 48 * loss;
    for (const split of ['train', 'validation']) {
      bench.querySelector('[data-trainable-line="' + split + '"]').setAttribute('points',
        points.map(point => x(point.step) + ',' + y(point[split].loss)).join(' '));
      const marker = bench.querySelector('[data-trainable-point="' + split + '"]');
      marker.setAttribute('cx', x(current.step));
      marker.setAttribute('cy', y(current[split].loss));
    }
    bench.querySelector('#trainable-loss-description').textContent = 'Perda em nats por token até o passo '
      + current.step + '. Treino: ' + precise.format(current.train.loss)
      + '. Validação: ' + precise.format(current.validation.loss) + '.';
  }

  function renderMatrix(weights) {
    const headings = document.createElement('tr');
    headings.append(document.createElement('td'));
    for (let position = 1; position <= weights.length; position++) {
      const column = document.createElement('th');
      column.scope = 'col';
      column.textContent = String(position);
      headings.append(column);
    }
    table.tHead.replaceChildren(headings);
    const rows = weights.map((probabilities, i) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = String(i + 1);
      row.append(heading);
      for (const probability of probabilities) {
        const cell = document.createElement('td');
        cell.textContent = compact.format(probability);
        cell.dataset.weight = String(probability);
        cell.style.setProperty('--trainable-weight', 34 * probability + '%');
        row.append(cell);
      }
      return row;
    });
    table.tBodies[0].replaceChildren(...rows);
  }

  function inspect() {
    const state = model.inspect(current.parameters, model.encode(prefix.value), mask.value === 'diagonal');
    renderMatrix(state.weights[Number(head.value)]);
    const probabilities = state.probabilities.at(-1);
    const best = probabilities.indexOf(Math.max(...probabilities));
    display('zero', number(probabilities[0]));
    display('one', number(probabilities[1]));
    display('token', '\\mathrm{' + model.vocabulary[best] + '}');
  }

  function selectCheckpoint() {
    const initialSeed = Number(seed.value);
    const target = Number(checkpoint.value);
    const points = runs[initialSeed].filter(point => point.step <= target);
    current = points.at(-1);
    plot(points);
    display('train', number(current.train.loss));
    display('validation', number(current.validation.loss));
    display('correct', current.validation.correct + '/' + current.validation.count);
    inspect();
    progress.textContent = 'Passo ' + current.step + ' · semente ' + initialSeed;
  }

  for (const step of checkpoints) checkpoint.add(new Option(String(step), String(step)));
  seed.addEventListener('change', selectCheckpoint);
  checkpoint.addEventListener('change', selectCheckpoint);
  prefix.addEventListener('change', inspect);
  head.addEventListener('change', inspect);
  mask.addEventListener('change', inspect);
  selectCheckpoint();
  bench.querySelector('[data-trainable-interactive]').hidden = false;
})();
