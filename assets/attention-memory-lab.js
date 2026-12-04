(() => {
  'use strict';
  const model = window.AttentionMemory;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-memoria-atencao [data-attention-memory]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-attention-' + key + ']');
  const names = ['query', 'key', 'beta', 'contrast', 'center', 'steps'];
  const controls = Object.fromEntries(names.map(name => [name, panel.querySelector('#attention-' + name)]));
  const labels = { query: 'q_0', key: '\\kappa', beta: '\\beta', contrast: 'a', center: 'b', steps: 't' };
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const number = value => decimal.format(value).replace(/^-0$/, '0').replace(',', '{,}');
  const x = value => 196 + 32 * value;
  const y = value => 132 - 24 * value;
  const point = (a, b) => x(a).toFixed(2) + ' ' + y(b).toFixed(2);

  function math(key, expression) {
    window.katex.render(expression, node(key), { throwOnError: true, strict: 'error', trust: false });
  }

  function render() {
    const parameters = Object.fromEntries(names.map(name => [name, Number(controls[name].value)]));
    const { query, key, beta, contrast, center, steps } = parameters;
    for (const name of names) {
      controls[name].setAttribute('aria-valuetext', decimal.format(parameters[name]));
      math(name, labels[name] + '=' + number(parameters[name]));
    }
    const first = model.pair(beta, key, contrast, center, query);
    const states = model.trajectory(beta, key, contrast, center, query, steps);
    const current = states.at(-1);
    const curve = Array.from({ length: 257 }, (_, index) => {
      const input = index / 32 - 4;
      return point(input, model.pair(beta, key, contrast, center, input).output[0]);
    });
    node('curve').setAttribute('d', 'M' + curve.join('L'));
    const path = [point(query, query)];
    for (let index = 1; index < states.length; index += 1) {
      path.push(point(states[index - 1], states[index]), point(states[index], states[index]));
    }
    node('path').setAttribute('d', 'M' + path.join('L'));
    node('point').setAttribute('cx', x(current));
    node('point').setAttribute('cy', y(current));
    node('description').textContent = 'Da consulta ' + decimal.format(query) +
      ' ao estado ' + decimal.format(current) + ' após ' + steps + ' passos. ' +
      'Os eixos permanecem entre menos quatro e quatro.';
    math('records', '\\begin{aligned}k_\\pm&=\\pm ' + number(key) +
      '\\\\v_-&=' + number(center - contrast) + ',\\quad v_+=' + number(center + contrast) + '\\end{aligned}');
    math('weight', '\\alpha_+(q_0)\\simeq ' + number(first.weights[1]));
    math('first', 'A_\\beta(q_0)\\simeq ' + number(first.output[0]));
    math('state', 'q_t\\simeq ' + number(current));
    const change = model.referenceEnergy(beta, key, current) - model.referenceEnergy(beta, key, query);
    math('change', 'E_K(q_t)-E_K(q_0)\\simeq ' + number(change));
  }

  const presets = {
    tied: { query: 0.25, key: 1, beta: 2, contrast: 1, center: 0, steps: 1 },
    swapped: { query: 0.25, key: 1, beta: 2, contrast: -1, center: 0, steps: 1 },
    constant: { query: 0, key: 1, beta: 2, contrast: 0, center: 2, steps: 1 },
  };
  panel.querySelectorAll('[data-attention-preset]').forEach(button => {
    button.addEventListener('click', () => {
      for (const [name, value] of Object.entries(presets[button.dataset.attentionPreset])) {
        controls[name].value = value;
      }
      render();
    });
  });
  for (const control of Object.values(controls)) control.addEventListener('input', render);
  render();
  panel.hidden = false;
})();
