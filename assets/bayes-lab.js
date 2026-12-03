(() => {
  'use strict';
  const bench = document.querySelector('#lab-bayes');
  if (!bench || !window.katex || !window.PreparationBayes) return;
  const prior = bench.querySelector('#bayes-prior');
  const observed = bench.querySelector('#bayes-count');
  const plot = bench.querySelector('[data-bayes-columns]');
  const plotDescription = bench.querySelector('#bayes-plot-desc');

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function tex(value) {
    if (value === null) return '\\text{indefinida}';
    return value.denominator === 1n ? String(value.numerator)
      : `\\dfrac{${value.numerator}}{${value.denominator}}`;
  }

  function segment(className, x, width) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('class', className);
    rect.setAttribute('x', x);
    rect.setAttribute('width', width);
    plot.append(rect);
    return rect;
  }

  const axisTicks = [...bench.querySelectorAll('[data-bayes-count-tick]')];
  const { width: plotWidth, height: plotHeight } = plot.ownerSVGElement.viewBox.baseVal;
  const columnWidth = plotWidth / axisTicks.length;
  const segmentWidth = columnWidth * 0.625;
  const columns = axisTicks.map((tick, count) => {
    math(tick, String(count));
    const x = count * columnWidth + (columnWidth - segmentWidth) / 2;
    return {
      tick,
      independent: segment('bayes-segment-independent', x, segmentWidth),
      shared: segment('bayes-segment-shared', x, segmentWidth),
    };
  });
  const probabilityTicks = [...bench.querySelectorAll('[data-bayes-probability-tick]')];
  ['1', '\\dfrac12', '0'].forEach((source, i) => math(probabilityTicks[i], source));

  function renderPlot(result) {
    const scale = plotHeight / Number(result.total);
    const describe = weight => {
      const { numerator, denominator } = window.PreparationBayes.rational(weight, result.total);
      return denominator === 1n ? String(numerator) : numerator + '/' + denominator;
    };
    const summary = columns.map(({ tick, independent, shared }, count) => {
      const independentHeight = Number(result.independent[count]) * scale;
      const sharedHeight = Number(result.shared[count]) * scale;
      independent.setAttribute('y', plotHeight - independentHeight);
      independent.setAttribute('height', independentHeight);
      shared.setAttribute('y', plotHeight - independentHeight - sharedHeight);
      shared.setAttribute('height', sharedHeight);
      tick.dataset.selected = String(count === result.observed);
      return 'Contagem ' + count + ', total ' + describe(result.marginal[count]) +
        ', independente ' + describe(result.independent[count]) +
        ' e compartilhada ' + describe(result.shared[count]) + '.';
    });
    plotDescription.textContent = 'A contagem selecionada é ' + result.observed + '. ' + summary.join(' ');
  }

  function render() {
    const result = window.PreparationBayes.prepare(Number(prior.value), Number(observed.value));
    renderPlot(result);
    math(bench.querySelector('[data-bayes-prior]'), `a=${tex(result.hypotheses[1].prior)}`);
    math(bench.querySelector('[data-bayes-observation]'), `p_a(${result.observed})=${tex(result.observation)}`);
    bench.querySelector('[data-bayes-status]').textContent = result.normalizer === 0n ? 'Posterior indefinida' : 'Observação com peso positivo';
    for (const hypothesis of result.hypotheses) {
      const card = bench.querySelector(`[data-hypothesis="${hypothesis.id}"]`);
      for (const key of ['prior', 'likelihood', 'joint', 'posterior']) math(card.querySelector(`[data-value="${key}"]`), tex(hypothesis[key]));
    }
    bench.dataset.observationNull = String(result.normalizer === 0n);
    bench.querySelector('[data-bayes-interactive]').hidden = false;
  }

  for (const id of ['I', 'C']) math(bench.querySelector(`[data-bayes-symbol="${id}"]`), `H_{\\mathrm ${id}}`);
  prior.addEventListener('input', render);
  observed.addEventListener('change', render);
  render();
})();
