(() => {
  'use strict';
  const bench = document.querySelector('#lab-bayes');
  if (!bench || !window.katex || !window.PreparationBayes) return;
  const prior = bench.querySelector('#bayes-prior');
  const observed = bench.querySelector('#bayes-count');

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function tex(value) {
    if (value === null) return '\\text{indefinida}';
    return value.denominator === 1n ? String(value.numerator)
      : `\\dfrac{${value.numerator}}{${value.denominator}}`;
  }

  function render() {
    const result = window.PreparationBayes.prepare(Number(prior.value), Number(observed.value));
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
