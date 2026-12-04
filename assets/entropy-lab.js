(() => {
  'use strict';
  const bench = document.getElementById('lab-entropia');
  const model = window.Entropy;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const size = at('#entropy-size');
  const count = at('#entropy-count');
  const values = Object.fromEntries(
    [...bench.querySelectorAll('[data-entropy-value]')]
      .map(node => [node.dataset.entropyValue, node])
  );
  const width = 600;
  const height = 260;
  const xOf = fraction => width * fraction;
  const yOf = nats => height * (1 - nats / model.verticalLimit);
  const rounded = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });
  let N = Number(size.value);
  let rows = model.profile(N);

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function approximateTex(value) {
    return value === 0 ? '0' : '\\approx ' + rounded.format(value).replace(',', '{,}');
  }

  function matchedMassTex(row) {
    const expression = '\\mathbb{P}_q(K=k)';
    if (row.k === 0 || row.k === N) return expression + '=1';
    // No centro de caixas pequenas, a probabilidade diádica cabe como fração exata.
    if (2 * row.k === N && N <= 8) {
      let numerator = row.multiplicity;
      let denominator = 1n << BigInt(N);
      while (numerator % 2n === 0n) {
        numerator /= 2n;
        denominator /= 2n;
      }
      return expression + '=\\dfrac{' + numerator + '}{' + denominator + '}';
    }
    return expression + approximateTex(row.matchedMass);
  }

  function svg(name, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  }

  function initializeAxes() {
    const ordinates = [model.verticalLimit, model.verticalLimit / 2, 0];
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    const grid = at('[data-entropy-grid]');
    const axisY = at('[data-entropy-y]');
    const axisX = at('[data-entropy-x]');
    const yLabels = ['\\ln 2', '\\dfrac{\\ln 2}{2}', '0'];
    const xLabels = ['0', '\\dfrac14', '\\dfrac12', '\\dfrac34', '1'];
    ordinates.forEach((y, i) => {
      const label = document.createElement('span');
      math(label, yLabels[i]);
      axisY.append(label);
      grid.append(svg('line', { x1: 0, x2: width, y1: yOf(y), y2: yOf(y), class: 'chart-grid' }));
    });
    ticks.forEach((x, i) => {
      const label = document.createElement('span');
      label.style.left = 100 * x + '%';
      math(label, xLabels[i]);
      axisX.append(label);
      grid.append(svg('line', { x1: xOf(x), x2: xOf(x), y1: 0, y2: height, class: 'chart-grid' }));
    });
    const segments = 128;
    const path = Array.from({ length: segments + 1 }, (_, i) => {
      const fraction = i / segments;
      const coordinates = [
        xOf(fraction).toFixed(3),
        yOf(model.binaryEntropy(fraction)).toFixed(3),
      ];
      return (i === 0 ? 'M' : 'L') + coordinates.join(' ');
    });
    at('[data-entropy-reference]').setAttribute('d', path.join(' '));
  }

  function drawPoints() {
    const radius = N <= 16 ? 3.5 : 2;
    at('[data-entropy-points]').replaceChildren(...rows.map(point => svg('circle', {
      'data-entropy-k': point.k,
      cx: xOf(point.fraction), cy: yOf(point.logPerParticle), r: radius, class: 'entropy-point',
    })));
  }

  function showMultiplicity(multiplicity) {
    const digits = String(multiplicity);
    // Cada trio continua em LaTeX. O elemento externo anuncia o inteiro completo.
    const groups = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ').split(' ');
    values.count.setAttribute('aria-label', digits);
    const chunks = groups.map(group => {
      const chunk = document.createElement('span');
      chunk.setAttribute('aria-hidden', 'true');
      math(chunk, group);
      return chunk;
    });
    values.count.replaceChildren(...chunks);
  }

  function updateSelection() {
    const row = rows[Number(count.value)];
    const marker = at('[data-entropy-current]');
    const difference = at('[data-entropy-gap]');
    const x = xOf(row.fraction);
    const y = yOf(row.logPerParticle);
    marker.setAttribute('cx', x);
    marker.setAttribute('cy', y);
    marker.dataset.entropyK = String(row.k);
    difference.setAttribute('x1', x);
    difference.setAttribute('x2', x);
    difference.setAttribute('y1', y);
    difference.setAttribute('y2', yOf(row.entropy));
    count.setAttribute('aria-valuetext', row.k + ' de ' + N + ' à esquerda');
    math(at('[data-entropy-selection]'), 'k=' + row.k);
    math(values.fraction, 'q=\\dfrac{' + row.k + '}{' + N + '}');
    math(values.finite, approximateTex(row.logPerParticle));
    math(values.limit, approximateTex(row.entropy));
    math(values.gap, approximateTex(row.gap));
    math(values.mass, matchedMassTex(row));
    showMultiplicity(row.multiplicity);
  }

  const formulas = {
    finite: '\\dfrac{\\ln W_N(k)}{N}',
    limit: 'h(q)',
    bias: 'p=q=\\dfrac{k}{N}',
    count: 'W_N(k)',
  };
  for (const node of bench.querySelectorAll('[data-entropy-formula]')) {
    math(node, formulas[node.dataset.entropyFormula]);
  }
  size.addEventListener('change', () => {
    const priorFraction = Number(count.value) / N;
    N = Number(size.value);
    rows = model.profile(N);
    count.max = String(N);
    count.value = String(Math.round(priorFraction * N));
    drawPoints();
    updateSelection();
  });
  count.addEventListener('input', updateSelection);
  at('[data-entropy-center]').addEventListener('click', () => {
    count.value = String(N / 2);
    updateSelection();
  });
  initializeAxes();
  drawPoints();
  updateSelection();
  at('[data-entropy-interactive]').hidden = false;
})();
