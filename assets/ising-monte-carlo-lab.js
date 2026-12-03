(() => {
  'use strict';
  const bench = document.getElementById('lab-monte-carlo');
  const model = window.IsingMonteCarlo;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const field = at('#monte-carlo-field');
  const coupling = at('#monte-carlo-coupling');
  const method = at('#monte-carlo-method');
  const lattice = at('[data-monte-carlo-lattice]');
  const referenceLine = at('[data-monte-carlo-reference]');
  const curve = at('[data-monte-carlo-curve]');
  const point = at('[data-monte-carlo-point]');
  const windowSize = 96;
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  const tex = value => rounded.format(value).replace(',', '{,}');
  const y = value => (88 - 72 * value).toFixed(3);
  const cells = Array.from({ length: model.size }, () => {
    const cell = document.createElement('span');
    cell.setAttribute('aria-hidden', 'true');
    lattice.append(cell);
    return cell;
  });
  let run;
  let exact;
  let history;

  function math(name, source) {
    const node = at('[data-monte-carlo-' + name + ']');
    if (source === null) {
      node.textContent = '—';
      return;
    }
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function plot(sweeps) {
    const start = sweeps > windowSize ? history[0].sweeps : 0;
    const extent = Math.max(1, sweeps - start);
    const x = step => (44 + 354 * (step - start) / extent).toFixed(3);
    const referenceY = y(exact.magnetization);
    referenceLine.setAttribute('y1', referenceY);
    referenceLine.setAttribute('y2', referenceY);
    at('[data-monte-carlo-start]').textContent = String(start);
    at('[data-monte-carlo-end]').textContent = sweeps ? String(sweeps) : '';
    point.setAttribute('visibility', history.length ? 'visible' : 'hidden');
    if (!history.length) {
      curve.removeAttribute('d');
      return;
    }
    const last = history.at(-1);
    const coordinates = history.map(item => x(item.sweeps) + ' ' + y(item.magnetization));
    curve.setAttribute('d', 'M' + coordinates.join('L'));
    point.setAttribute('cx', x(last.sweeps));
    point.setAttribute('cy', y(last.magnetization));
  }

  function render(state) {
    let positive = 0;
    state.spins.forEach((spin, index) => {
      if (spin === 1) positive += 1;
      cells[index].dataset.spin = String(spin);
      cells[index].textContent = spin === 1 ? '+' : '−';
    });
    lattice.setAttribute('aria-label', 'Rede periódica com ' + positive
      + ' spins positivos e ' + (model.size - positive) + ' negativos');
    math('count', String(state.sweeps));
    math('sample-m', state.magnetization === null ? null : '\\overline m_n\\approx ' + tex(state.magnetization));
    math('sample-c', state.bondMean === null ? null : '\\overline c_n\\approx ' + tex(state.bondMean));
    plot(state.sweeps);
  }

  function reset() {
    const K = Number(coupling.value);
    const b = Number(field.value);
    run = model.createRun(K, b, method.value);
    exact = model.exact(K, b);
    history = [];
    coupling.setAttribute('aria-valuetext', 'Acoplamento ' + rounded.format(K));
    field.setAttribute('aria-valuetext', 'Campo ' + rounded.format(b));
    math('coupling', 'K=' + tex(K));
    math('field', 'b=' + tex(b));
    math('exact-m', '\\langle m\\rangle_\\pi' + (b === 0 ? '=0' : '\\approx ' + tex(exact.magnetization)));
    math('exact-c', '\\langle c\\rangle_\\pi\\approx ' + tex(exact.bondMean));
    render(run.snapshot());
  }

  for (const button of bench.querySelectorAll('[data-monte-carlo-step]')) {
    button.addEventListener('click', () => {
      const steps = Number(button.dataset.monteCarloStep);
      let state;
      for (let count = 0; count < steps; count += 1) {
        state = run.sweep();
        history.push({ sweeps: state.sweeps, magnetization: state.magnetization });
      }
      history = history.slice(-windowSize);
      render(state);
    });
  }
  coupling.addEventListener('input', reset);
  field.addEventListener('input', reset);
  method.addEventListener('change', reset);
  at('[data-monte-carlo-reset]').addEventListener('click', reset);
  reset();
  at('[data-monte-carlo-interactive]').hidden = false;
})();
