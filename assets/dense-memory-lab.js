(() => {
  'use strict';
  const model = window.DenseMemory;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-memoria-densa [data-dense-interactive]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-dense-' + key + ']');
  const potential = panel.querySelector('#dense-potential');
  const site = panel.querySelector('#dense-site');
  const bars = panel.querySelectorAll('[data-dense-bar]');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

  function math(key, formula) {
    window.katex.render(formula, node(key), { throwOnError: true, strict: 'error', trust: false });
  }

  function update() {
    const index = Number(site.value);
    const result = model.example(potential.value);
    const chosen = result.sites[index - 1];
    chosen.contributions.forEach((value, memory) => {
      bars[memory].setAttribute('x', 180 + 120 * Math.min(0, value));
      bars[memory].setAttribute('width', 120 * Math.abs(value));
    });
    node('description').textContent = chosen.contributions.map((value, memory) =>
      'Memória ' + (memory + 1) + ': ' + decimal.format(value)).join('. ');
    math('site', 'i=' + index);
    const field = decimal.format(chosen.field).replace(',', '{,}');
    math('field', '\\widetilde h_i' + (chosen.field === 0 ? '=' : '\\simeq ') + field);
    math('decision', 'T_F(s)_i=' + (chosen.decision > 0 ? '+1' : '-1'));
    math('distance', 'd_{\\mathrm H}(T_F(s),\\xi^1)=' + result.distance);
  }

  potential.addEventListener('change', update);
  site.addEventListener('input', update);
  update();
  panel.hidden = false;
})();
