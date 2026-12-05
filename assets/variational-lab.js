(() => {
  'use strict';
  const bench = document.getElementById('lab-variacional');
  const model = window.VariationalLab;
  if (!bench || !model || !window.katex) return;

  const at = selector => bench.querySelector(selector);
  const mean = at('#variational-mean');
  const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const texNumber = number => format.format(number).replace(',', '{,}');
  const vertices = [[36, 282], [180, 282 - 144 * Math.sqrt(3)], [324, 282]];

  function point(law) {
    return [0, 1].map(axis => vertices.reduce(
      (coordinate, vertex, index) => coordinate + law[index] * vertex[axis], 0,
    ));
  }

  function moveCircle(circle, [x, y]) {
    circle.setAttribute('cx', String(x));
    circle.setAttribute('cy', String(y));
  }

  function math(node, source) {
    window.katex.render(source, node, { throwOnError: true, strict: 'error', trust: false });
  }

  at('[data-variational-simplex]').setAttribute('points', vertices.join(' '));
  moveCircle(at('[data-variational-reference]'), point(model.reference));
  vertices.forEach(([x], index) => {
    const label = at('[data-variational-vertex="' + index + '"]');
    label.style.left = 100 * x / 360 + '%';
    label.style.top = 100 * (index === 1 ? 13 : 302) / 324 + '%';
    math(label, 'K=' + index);
  });

  function update() {
    const u = Number(mean.value);
    const { start, end, minimum, maximumEntropy, distance } = model.slice(u);
    const [x1, y1] = point(start);
    const [x2, y2] = point(end);
    const line = at('[data-variational-slice]');
    for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) {
      line.setAttribute(name, String(value));
    }
    moveCircle(at('[data-variational-minimum]'), point(minimum));
    const [entropyX, entropyY] = point(maximumEntropy);
    at('[data-variational-entropy-marker]').setAttribute(
      'transform', 'translate(' + entropyX + ' ' + entropyY + ') rotate(45)',
    );
    mean.setAttribute('aria-valuetext', format.format(u));
    math(at('[data-variational-mean]'), 'u=' + texNumber(u));
    math(at('[data-variational-law]'),
      'p_\\star\\approx(' + minimum.map(texNumber).join(',\\,') + ')');
    math(at('[data-variational-entropy-law]'),
      'p_H\\approx(' + maximumEntropy.map(texNumber).join(',\\,') + ')');
    math(at('[data-variational-distance]'),
      '\\|p_\\star-r\\|' + (distance === 0 ? '=0' : '\\approx ' + texNumber(distance)));
  }

  mean.addEventListener('input', update);
  at('[data-variational-center]').addEventListener('click', () => {
    mean.value = '1';
    update();
  });
  update();
  at('[data-variational-interactive]').hidden = false;
})();
