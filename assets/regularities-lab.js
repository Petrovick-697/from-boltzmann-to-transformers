(() => {
  'use strict';
  const bench = document.getElementById('lab-regularidades');
  const model = window.Regularities;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const size = at('#regularities-size');
  const preparation = at('#regularities-preparation');
  const prior = at('#regularities-prior');
  const weightLabel = at('[data-regularities-weight-label]');
  const scale = at('#regularities-scale');
  const epsilon = at('#regularities-epsilon');
  const plot = at('[data-regularities-chart]');
  const axisX = at('[data-regularities-x]');
  const axisY = at('[data-regularities-y]');
  const tableRows = at('[data-regularities-rows]');
  const valueCells = Object.fromEntries(
    [...bench.querySelectorAll('[data-regularities-value]')]
      .map(node => [node.dataset.regularitiesValue, node])
  );
  const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
  const rounded = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 4, useGrouping: false });
  const width = 600;
  const height = 260;
  const limit = model.scaledLimit;
  const fractionTicks = [
    [0, '0'], [0.25, '\\dfrac14'], [0.5, '\\dfrac12'], [0.75, '\\dfrac34'], [1, '1'],
  ];
  const scaledTicks = [-limit, -limit / 2, 0, limit / 2, limit].map(x => [x, String(x)]);
  const normalCurve = Array.from({ length: 129 }, (_, i) => {
    const x = -limit + (2 * limit * i) / 128;
    return [x, model.normalCdf(x)];
  });

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function asNumber(value) {
    return Number(value.numerator) / Number(value.denominator);
  }

  function decimalTex(value) {
    if (value === 0 || value >= 0.0001) return rounded.format(value).replace(',', '{,}');
    const [coefficient, exponent] = value.toExponential(3).split('e');
    return rounded.format(Number(coefficient)).replace(',', '{,}')
      + `\\times10^{${Number(exponent)}}`;
  }

  function exactTex(value) {
    return value.denominator === 1n ? String(value.numerator)
      : `\\dfrac{${value.numerator}}{${value.denominator}}`;
  }

  function readoutTex(value, symbol = '') {
    if (value.denominator <= 99999n) return (symbol ? symbol + '=' : '') + exactTex(value);
    return symbol + '\\approx ' + decimalTex(asNumber(value));
  }

  function svg(name, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  }

  function ticksFor(view) {
    return view === 'scaled' ? scaledTicks : fractionTicks;
  }

  function draw(result, view) {
    const ticks = ticksFor(view);
    const lo = ticks[0][0];
    const hi = ticks.at(-1)[0];
    const scaled = view === 'scaled';
    const xOf = x => width * (x - lo) / (hi - lo);
    const yOf = p => height * (1 - p);
    const layers = document.createDocumentFragment();

    if (!scaled) {
      const tolerance = asNumber(result.tolerance);
      layers.append(svg('rect', {
        x: xOf(0.5 - tolerance), y: 0,
        width: xOf(0.5 + tolerance) - xOf(0.5 - tolerance), height,
        class: 'regularities-band',
      }));
    }
    for (const p of [0, 0.5, 1]) layers.append(svg('line', {
      x1: 0, x2: width, y1: yOf(p), y2: yOf(p), class: 'chart-grid',
    }));
    for (const [x] of ticks) layers.append(svg('line', {
      x1: xOf(x), x2: xOf(x), y1: 0, y2: height, class: 'chart-grid',
    }));

    const total = Number(result.total);
    const before = result.points.findLast(point => point[view] < lo)?.cumulative ?? 0n;
    const stepPath = [`M0 ${yOf(Number(before) / total).toFixed(3)}`];
    for (const point of result.points) {
      if (point[view] < lo || point[view] > hi || point.weight === 0n) continue;
      stepPath.push(`H${xOf(point[view]).toFixed(3)} V${yOf(Number(point.cumulative) / total).toFixed(3)}`);
    }
    stepPath.push(`H${width}`);
    layers.append(svg('path', { d: stepPath.join(' '), class: 'regularities-cdf' }));

    if (scaled) {
      const path = normalCurve.map(([x, p], i) =>
        `${i ? 'L' : 'M'}${xOf(x).toFixed(3)} ${yOf(p).toFixed(3)}`).join(' ');
      layers.append(svg('path', { d: path, class: 'regularities-normal' }));
    }
    plot.replaceChildren(layers);
    plot.setAttribute('aria-label', scaled
      ? 'Função de distribuição dos desvios ampliados e referência normal padrão'
      : 'Função de distribuição da fração à esquerda com a faixa de tolerância');

    axisX.replaceChildren(...ticks.map(([x, label]) => {
      const span = document.createElement('span');
      span.style.left = `${100 * xOf(x) / width}%`;
      math(span, label);
      return span;
    }));
  }

  function updateTable(result, view) {
    const scaled = view === 'scaled';
    math(at('[data-regularities-threshold]'), scaled ? 'z' : 'r');
    math(at('[data-regularities-cdf]'), scaled ? 'F_{Z_N}(z)' : 'F_{R_N}(r)');
    const normalHeading = at('[data-regularities-normal]');
    normalHeading.hidden = !scaled;
    if (scaled) math(normalHeading, '\\Phi(z)');
    const rows = ticksFor(view).map(([x, label]) => {
      const row = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      const td = document.createElement('td');
      math(th, label);
      math(td, readoutTex(model.cumulativeAt(result, view, x)));
      row.append(th, td);
      if (scaled) {
        const normal = document.createElement('td');
        math(normal, x === 0 ? '\\dfrac12' : '\\approx ' + decimalTex(model.normalCdf(x)));
        row.append(normal);
      }
      return row;
    });
    tableRows.replaceChildren(...rows);
  }

  function render() {
    const view = scale.value;
    const scaled = view === 'scaled';
    const parity = preparation.value === 'even-parity';
    const result = model.prepare(Number(size.value), Number(prior.value), Number(epsilon.value), preparation.value);
    weightLabel.hidden = parity;
    prior.hidden = parity;
    prior.disabled = parity;
    if (!parity) {
      math(at('[data-regularities-prior]'), `a=${exactTex(result.prior)}`);
      prior.setAttribute('aria-valuetext', percent.format(asNumber(result.prior)));
    }
    math(at('[data-regularities-epsilon]'), `\\varepsilon=${exactTex(result.tolerance)}`);
    const tailSymbol = parity ? 'p_{N,\\mathrm{P}}(\\varepsilon)' : 'p_{N,a}(\\varepsilon)';
    math(valueCells.tail, readoutTex(result.toleranceTail, tailSymbol));
    math(valueCells.variance, scaled
      ? readoutTex(result.varianceScaled, '\\operatorname{Var}(Z_N)')
      : readoutTex(result.varianceFraction, '\\operatorname{Var}(R_N)'));
    math(valueCells.chebyshev, readoutTex(result.chebyshev, 'B_{\\mathrm{Ch}}'));
    math(valueCells.exponential, result.exponential === 1
      ? 'B_{\\mathrm{exp}}=1' : `B_{\\mathrm{exp}}\\approx ${decimalTex(result.exponential)}`);
    at('[data-regularities-outside]').hidden = !scaled;
    if (scaled) math(valueCells.outside, readoutTex(result.outsideWindow, '\\mathbb P(|Z_N|>4)'));
    at('[data-regularities-band]').hidden = scaled;
    at('[data-regularities-reference]').hidden = !scaled;
    draw(result, view);
    updateTable(result, view);
  }

  for (const label of ['1', '\\dfrac12', '0']) {
    const span = document.createElement('span');
    math(span, label);
    axisY.append(span);
  }
  for (const select of [size, preparation, scale, epsilon]) select.addEventListener('change', render);
  prior.addEventListener('input', render);
  render();
  at('[data-regularities-interactive]').hidden = false;
})();
