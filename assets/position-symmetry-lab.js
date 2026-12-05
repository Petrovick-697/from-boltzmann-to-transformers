(() => {
  'use strict';
  if (!window.PositionSymmetry || !window.katex) return;
  const panel = document.querySelector('#lab-simetrias-posicoes [data-position-symmetry-interactive]');
  if (!panel) return;
  const orderInput = panel.querySelector('#position-symmetry-order');
  const modeInput = panel.querySelector('#position-symmetry-mode');
  const originalTable = panel.querySelector('[data-position-original]');
  const reorderedTable = panel.querySelector('[data-position-reordered]');
  const output = panel.querySelector('[data-position-output]');
  const permutedOutput = panel.querySelector('[data-position-permuted]');
  const comparison = panel.querySelector('[data-position-comparison]');
  const symbols = ['A', 'B', 'C'];

  function math(node, formula) {
    window.katex.render(formula, node, { throwOnError: true, strict: 'error', trust: false });
  }

  function fraction(numerator, denominator) {
    if (numerator % denominator === 0) return String(numerator / denominator);
    return '\\tfrac{' + numerator + '}{' + denominator + '}';
  }

  function header(row, scope, name) {
    const cell = document.createElement('th');
    cell.scope = scope;
    cell.textContent = name;
    row.append(cell);
  }

  function drawMatrix(table, labels, rows) {
    const head = table.tHead;
    const body = table.tBodies[0];
    head.replaceChildren();
    body.replaceChildren();
    const columnNames = head.insertRow();
    columnNames.insertCell();
    for (const label of labels) header(columnNames, 'col', label);
    rows.forEach(({ counts, denominator }, index) => {
      const row = body.insertRow();
      header(row, 'row', labels[index]);
      for (const count of counts) {
        const cell = row.insertCell();
        cell.style.setProperty('--position-weight', (36 * count / denominator) + '%');
        math(cell, fraction(count, denominator));
      }
    });
  }

  function vector(rows) {
    const terms = rows.map(({ numerator, denominator }) => fraction(numerator, denominator));
    return '\\bigl(' + terms.join(',\\,') + '\\bigr)';
  }

  function update() {
    const order = Array.from(orderInput.value, Number);
    const result = window.PositionSymmetry.compareOrder(order, modeInput.value);
    drawMatrix(originalTable, symbols, result.original);
    drawMatrix(reorderedTable, order.map(index => symbols[index]), result.recalculated);
    math(output, vector(result.recalculated));
    math(permutedOutput, vector(result.permuted));
    comparison.textContent = result.matches ? 'Saídas coincidem.' : 'Saídas diferem.';
  }

  orderInput.addEventListener('change', update);
  modeInput.addEventListener('change', update);
  update();
  panel.hidden = false;
})();
