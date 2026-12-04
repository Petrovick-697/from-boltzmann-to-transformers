(() => {
  'use strict';
  const model = window.AttentionScale;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-escala-atencao [data-attention-scale-interactive]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-scale-' + key + ']');
  const dimension = panel.querySelector('#attention-scale-dimension');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

  function math(key, formula) {
    window.katex.render(formula, node(key), { throwOnError: true, strict: 'error', trust: false });
  }

  function percentage(probability) {
    return decimal.format(100 * probability);
  }

  function drawBar(mode, value) {
    const width = 238 * value;
    node('bar-' + mode).setAttribute('width', width);
    node('point-' + mode).setAttribute('cx', 112 + width);
    const formatted = percentage(value).replace(',', '{,}');
    math('prob-' + mode, value === 0 ? 'p=0' : 'p\\simeq ' + formatted + '\\,\\%');
  }

  function update() {
    const size = Number(dimension.value);
    const result = model.profile(size);
    drawBar('unscaled', result.unscaled);
    drawBar('scaled', result.scaled);
    node('description').textContent = 'Sem escala, ' + percentage(result.unscaled) +
      ' por cento. Com escala, ' + percentage(result.scaled) + ' por cento.';
    math('dimension', 'd_k=' + size);
    math('var-unscaled', '\\operatorname{Var}(D)=' + result.unscaledVariance);
    math('var-scaled', '\\operatorname{Var}(D/\\sqrt{d_k})=' + result.scaledVariance);
  }

  dimension.addEventListener('input', update);
  update();
  panel.hidden = false;
})();
