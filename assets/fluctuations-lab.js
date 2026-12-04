(() => {
  'use strict';
  const model = window.PreparationFluctuations;
  if (!model || !window.katex) return;
  const namespace = 'http://www.w3.org/2000/svg';
  const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function tex(value) {
    return value.denominator === 1n ? String(value.numerator)
      : `\\dfrac{${value.numerator}}{${value.denominator}}`;
  }

  function svgElement(name, attributes) {
    const node = document.createElementNS(namespace, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  }

  function renderVarianceFractions(bench, result) {
    const total = result.before.variance;
    for (const key of ['within', 'between']) {
      const value = result[key];
      const share = model.rational(
        value.numerator * total.denominator, value.denominator * total.numerator,
      );
      math(bench.querySelector('[data-variance-share="' + key + '"]'), tex(share));
      const ratio = Number(share.numerator) / Number(share.denominator);
      bench.querySelector('[data-variance-segment="' + key + '"]').style.width = 100 * ratio + '%';
    }
  }

  function draw(bench, result, distribution, conditional) {
    const chart = bench.querySelector('[data-chart]');
    const layers = document.createDocumentFragment();
    for (const p of [0, 0.5, 1]) layers.append(svgElement('line', {
      x1: 0, x2: 600, y1: 260 * (1 - p), y2: 260 * (1 - p), class: 'chart-grid',
    }));
    const column = 600 / (result.N + 1);
    function bars(law, className) {
      law.weights.forEach((weight, k) => {
        const height = 260 * Number(weight) / Number(law.total);
        layers.append(svgElement('rect', {
          x: column * k + column * 0.1, y: 260 - height,
          width: column * 0.8, height, class: className,
          'data-count': k, 'data-weight': weight,
        }));
      });
    }
    // O contorno posterior ao preenchimento mantém a lei anterior visível.
    bars(distribution, 'chart-bar');
    if (conditional) bars(result.before, 'chart-before');
    const mean = Number(distribution.mean.numerator) / Number(distribution.mean.denominator);
    const meanX = column * (mean + 0.5);
    layers.append(svgElement('line', { x1: meanX, x2: meanX, y1: 0, y2: 260, class: 'chart-mean' }));
    chart.replaceChildren(layers);
    const xAxis = bench.querySelector('[data-x-axis]');
    xAxis.replaceChildren(...[0, result.N / 2, result.N].map(k => {
      const span = document.createElement('span');
      span.style.left = `${100 * (k + 0.5) / (result.N + 1)}%`;
      math(span, String(k));
      return span;
    }));
  }

  function mount(id, conditional) {
    const bench = document.getElementById(id);
    if (!bench) return;
    const size = bench.querySelector('[data-size]');
    const prior = bench.querySelector('[data-prior-input]');
    const observed = bench.querySelector('[data-observed]');
    const yAxis = bench.querySelector('[data-y-axis]');
    for (const source of ['1', '\\dfrac12', '0']) {
      const span = document.createElement('span');
      math(span, source);
      yAxis.append(span);
    }
    math(bench.querySelector('[data-count-heading]'), 'k');

    function render() {
      const result = model.prepare(Number(size.value), Number(prior.value));
      const b = conditional ? Number(observed.value) : null;
      const distribution = conditional ? result.conditioned[b] : result.before;
      const values = conditional ? {
        mean: `m_${b}=${tex(distribution.mean)}`,
        variance: `v_${b}=${tex(distribution.variance)}`,
        within: `V_{\\mathrm{dentro}}=${tex(result.within)}`,
        between: `V_{\\mathrm{entre}}=${tex(result.between)}`,
        total: `\\operatorname{Var}(n)=${tex(result.before.variance)}`,
      } : {
        mean: `\\mathbb E n=${tex(distribution.mean)}`,
        variance: `\\operatorname{Var}(n)=${tex(distribution.variance)}`,
        covariance: `\\operatorname{Cov}(X_i,X_j)=${tex(result.covariance)}`,
        fraction: `\\operatorname{Var}\\!\\left(\\dfrac nN\\right)=${tex(result.varianceFraction)}`,
      };
      math(bench.querySelector('[data-prior]'), `a=${tex(result.prior)}`);
      prior.setAttribute('aria-valuetext', percent.format(Number(result.prior.numerator) / Number(result.prior.denominator)));
      for (const [key, value] of Object.entries(values)) math(bench.querySelector(`[data-result="${key}"]`), value);
      if (conditional) {
        renderVarianceFractions(bench, result);
        math(bench.querySelector('[data-observation]'), `X_1=b=${b}`);
        math(bench.querySelector('[data-observation-probability]'), `\\mathbb P(X_1=${b})=${tex(result.observationProbability)}`);
      }
      math(bench.querySelector('[data-law-heading]'), conditional ? `\\mathbb P(n=k\\mid X_1=${b})` : 'p_a(k)');
      const rows = distribution.probabilities.map((probability, k) => {
        const row = document.createElement('tr');
        const label = document.createElement('th');
        label.scope = 'row';
        math(label, String(k));
        const cell = document.createElement('td');
        math(cell, tex(probability));
        row.append(label, cell);
        return row;
      });
      bench.querySelector('[data-probabilities]').replaceChildren(...rows);
      draw(bench, result, distribution, conditional);
      bench.dataset.size = String(result.N);
      bench.dataset.prior = String(result.priorStep);
      bench.dataset.observed = conditional ? String(b) : '';
      bench.querySelector('[data-fluctuations-interactive]').hidden = false;
    }

    size.addEventListener('change', render);
    prior.addEventListener('input', render);
    if (observed) observed.addEventListener('change', render);
    render();
  }

  mount('lab-flutuacoes', false);
  mount('lab-medida', true);
})();
