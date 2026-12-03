(() => {
  'use strict';
  const model = window.NeuralChapter;
  if (!model || !window.katex) return;

  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const tex = number => decimal.format(Object.is(number, -0) ? 0 : number).replace(',', '{,}');

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function startXor(bench) {
    const angle = bench.querySelector('#xor-angle');
    const threshold = bench.querySelector('#xor-threshold');
    const boundary = bench.querySelector('[data-xor-boundary]');
    const markers = bench.querySelectorAll('[data-xor-mistake]');

    function update() {
      const degrees = Number(angle.value);
      const t = Number(threshold.value);
      const { normal: [cosine, sine], hits, correct } = model.classify(degrees, t);
      const drawX = coordinate => 125 + 120 * coordinate;
      const drawY = coordinate => 185 - 120 * coordinate;
      boundary.setAttribute('x1', drawX(t * cosine - 3 * sine));
      boundary.setAttribute('y1', drawY(t * sine + 3 * cosine));
      boundary.setAttribute('x2', drawX(t * cosine + 3 * sine));
      boundary.setAttribute('y2', drawY(t * sine - 3 * cosine));
      hits.forEach((hit, index) => markers[index].setAttribute('visibility', hit ? 'hidden' : 'visible'));
      angle.setAttribute('aria-valuetext', decimal.format(degrees) + ' graus');
      threshold.setAttribute('aria-valuetext', decimal.format(t));
      math(bench.querySelector('[data-xor-angle]'), '\\varphi=' + tex(degrees) + '^\\circ');
      math(bench.querySelector('[data-xor-threshold]'), 't=' + tex(t));
      math(bench.querySelector('[data-xor-correct]'), '\\frac{' + correct + '}{4}');
    }

    angle.addEventListener('input', update);
    threshold.addEventListener('input', update);
    update();
    bench.querySelector('[data-xor-interactive]').hidden = false;
  }

  function startDifferentiation(bench) {
    const xInput = bench.querySelector('#ad-input-x');
    const yInput = bench.querySelector('#ad-input-y');
    const seed = bench.querySelector('#ad-seed');
    const rows = [...bench.querySelectorAll('[data-ad-node]')].map(row => ({
      key: row.dataset.adNode,
      value: row.querySelector('[data-ad-value]'),
      tangent: row.querySelector('[data-ad-tangent]'),
      adjoint: row.querySelector('[data-ad-adjoint]'),
    }));
    for (const row of bench.querySelectorAll('[data-ad-node]')) {
      math(row.querySelector('th'), row.dataset.adNode);
    }

    function update() {
      const x = Number(xInput.value);
      const y = Number(yInput.value);
      const { values, tangent, adjoint, xBranches: [first, second] } = model.differentiate(x, y, seed.value);
      math(bench.querySelector('[data-ad-input-x]'), 'x=' + tex(x));
      math(bench.querySelector('[data-ad-input-y]'), 'y=' + tex(y));
      for (const row of rows) {
        math(row.value, tex(values[row.key]));
        math(row.tangent, tex(tangent[row.key]));
        math(row.adjoint, tex(adjoint[row.key]));
      }
      const signedSecond = second < 0 ? '(' + tex(second) + ')' : tex(second);
      math(bench.querySelector('[data-ad-directional]'), '\\dot J=' + tex(tangent.J));
      math(bench.querySelector('[data-ad-branches]'), '\\overline x=' + tex(first) + '+' + signedSecond + '=' + tex(adjoint.x));
    }

    xInput.addEventListener('input', update);
    yInput.addEventListener('input', update);
    seed.addEventListener('change', update);
    update();
    bench.querySelector('[data-ad-interactive]').hidden = false;
  }

  const xor = document.getElementById('lab-xor');
  const differentiation = document.getElementById('lab-diferenciacao');
  if (xor) startXor(xor);
  if (differentiation) startDifferentiation(differentiation);
})();
