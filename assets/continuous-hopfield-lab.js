(() => {
  'use strict';
  const model = window.ContinuousHopfield;
  if (!model || !window.katex) return;
  const panel = document.querySelector('#lab-hopfield-continuo [data-continuous-hopfield]');
  if (!panel) return;
  const node = key => panel.querySelector('[data-continuous-' + key + ']');
  const beta = panel.querySelector('#continuous-beta');
  const initial = panel.querySelector('#continuous-start');
  const steps = panel.querySelector('#continuous-steps');
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const plotX = x => 192 + 134 * x;
  const plotY = y => 117 - 96 * y;
  const point = (x, y) => plotX(x).toFixed(2) + ' ' + plotY(y).toFixed(2);

  function math(key, label, value, exact = false) {
    const rounded = decimal.format(value).replace(/^-0$/, '0').replace(',', '{,}');
    const relation = exact || value === 0 ? '=' : '\\simeq ';
    window.katex.render(label + relation + rounded, node(key),
      { throwOnError: true, strict: 'error', trust: false });
  }

  function drawTrajectory() {
    const rate = Number(beta.value);
    const x0 = Number(initial.value);
    const k = Number(steps.value);
    const states = model.trajectory(rate, x0, k);
    const current = states.at(-1);
    const points = [point(x0, x0)];
    for (let index = 1; index < states.length; index += 1) {
      points.push(point(states[index - 1], states[index]), point(states[index], states[index]));
    }
    node('path').setAttribute('d', 'M' + points.join('L'));
    node('point').setAttribute('cx', plotX(current));
    node('point').setAttribute('cy', plotY(current));
    node('description').textContent = 'Da pista ' + decimal.format(x0) +
      ' ao estado ' + decimal.format(current) + ' após ' + k + ' iterações.';
    initial.setAttribute('aria-valuetext', decimal.format(x0));
    math('start', 'x_0', x0, true);
    math('steps', 'k', k, true);
    math('state', 'x_k', current);
    math('drop', 'E_\\beta(x_0)-E_\\beta(x_k)', model.energy(rate, x0) - model.energy(rate, current));
    math('slope', 'T_\\beta\'(x_k)', model.slope(rate, current));
  }

  function drawMap() {
    const rate = Number(beta.value);
    const points = Array.from({ length: 121 }, (_, index) => {
      const x = index / 60 - 1;
      return point(x, model.update(rate, x));
    });
    node('curve').setAttribute('d', 'M' + points.join('L'));
    beta.setAttribute('aria-valuetext', decimal.format(rate));
    math('beta', '\\beta', rate, true);
    drawTrajectory();
  }

  beta.addEventListener('input', drawMap);
  initial.addEventListener('input', drawTrajectory);
  steps.addEventListener('input', drawTrajectory);
  drawMap();
  panel.hidden = false;
})();
