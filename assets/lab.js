/* O modelo calcula; esta camada apenas apresenta os mesmos resultados em LaTeX. */
(() => {
  'use strict';
  const bench = document.querySelector('#lab-ocupacao');
  if (!bench || !window.katex || !window.Occupancy) return;
  const controls = bench.querySelector('[data-interactive]');
  const count = bench.querySelector('#particle-count');
  const ns = 'http://www.w3.org/2000/svg';

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function fraction(numerator, denominator) {
    const f = window.Occupancy.fraction(numerator, denominator);
    if (f.denominator === 1n) return String(f.numerator);
    // Denominadores grandes são potências de dois; preservar exatidão sem recorte no celular.
    const powerOfTwo = (f.denominator & (f.denominator - 1n)) === 0n;
    const denominatorTex = f.denominator >= 1024n && powerOfTwo
      ? `2^{${f.denominator.toString(2).length - 1}}` : String(f.denominator);
    return `\\dfrac{${f.numerator}}{${denominatorTex}}`;
  }

  function rect(parent, attributes) {
    const node = document.createElementNS(ns, 'rect');
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    parent.append(node);
  }

  function render() {
    const preparation = bench.querySelector('input[name="preparation"]:checked').value;
    const result = window.Occupancy.distribution(Number(count.value), preparation);
    const { N, rows, total, bandCount, weightedCount, varianceNumerator, varianceDenominator } = result;
    math(bench.querySelector('[data-particle-label]'), `N=${N}`);
    const bars = bench.querySelector('[data-bars]');
    bars.replaceChildren();
    const step = 640 / (N + 1);
    for (const row of rows) {
      rect(bars, {
        x: (row.n + 0.08) * step, y: 216 - row.probability * 200,
        width: 0.84 * step, height: row.probability * 200,
        fill: row.central ? '#3b3fd8' : '#566079',
      });
    }
    for (const [i, n] of [0, N / 2, N].entries()) {
      const tick = bench.querySelector(`[data-tick="${i}"]`);
      math(tick, `n=${n}`);
      tick.style.left = `${100 * (n + 0.5) / (N + 1)}%`;
    }
    math(bench.querySelector('[data-mean]'), `\\dfrac{\\langle n\\rangle}{N}=${fraction(weightedCount, total * BigInt(N))}`);
    math(bench.querySelector('[data-variance]'), `\\operatorname{Var}\\!\\left(\\dfrac{n}{N}\\right)=${fraction(varianceNumerator, varianceDenominator)}`);
    const percentage = (100 * Number(bandCount) / Number(total)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
    math(bench.querySelector('[data-band-event]'), '\\mathbb{P}\\!\\left(\\dfrac14\\leq\\dfrac nN\\leq\\dfrac34\\right)');
    math(bench.querySelector('[data-band-value]'), `=${fraction(bandCount, total)}`);
    math(bench.querySelector('[data-band-percent]'), `\\approx ${percentage.replace(',', '{,}')}\\%`);

    const body = bench.querySelector('[data-probabilities]');
    body.replaceChildren();
    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.dataset.central = String(row.central);
      const label = document.createElement('th');
      label.scope = 'row';
      const value = document.createElement('td');
      math(label, String(row.n));
      math(value, fraction(row.count, total));
      tr.append(label, value);
      body.append(tr);
    }
    // A comparação de modelos não altera a escala vertical (probabilidade de 0 a 1).
    controls.hidden = false;
  }

  const grid = bench.querySelector('[data-grid]');
  math(bench.querySelector('[data-column-n]'), 'n');
  for (const y of [16, 116, 216]) rect(grid, { x: 0, y, width: 640, height: 1, fill: '#d3d9e3' });
  for (const [i, source] of ['1', '\\dfrac12', '0'].entries()) math(bench.querySelector(`[data-probability-tick="${i}"]`), source);
  bench.addEventListener('change', render);
  render();
})();
