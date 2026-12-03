const assert = require('node:assert/strict');
const test = require('node:test');
const { classify, differentiate } = require('../assets/neural.cjs');

test('redes neurais: a bancada do XOR respeita os empates e o máximo de três acertos', () => {
  assert.deepEqual(classify(45, 0.5).hits, [true, true, true, false]);
  assert.deepEqual(classify(90, 0).hits, [false, true, true, false]);
  let best = 0;
  for (let angle = -180; angle <= 180; angle += 5) {
    for (let tick = -30; tick <= 30; tick += 1) {
      const { correct } = classify(angle, tick / 20);
      best = Math.max(best, correct);
    }
  }
  assert.equal(best, 3);
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      const s = x + y;
      const output = Math.max(0, s) - 2 * Math.max(0, s - 1);
      assert.equal(output, Number(x !== y));
    }
  }
});

test('redes neurais: a diferenciação acumula os ramos compartilhados', () => {
  const loss = (x, y) => (x + x * y) ** 2 / 2;
  const step = 0.0001;
  for (const x of [-3, 0, 2, 3]) {
    for (const y of [-3, -2, -1, 0, 3]) {
      const directX = differentiate(x, y, 'x');
      const directY = differentiate(x, y, 'y');
      assert.equal(directX.values.J, loss(x, y));
      assert.ok(Math.abs(directX.tangent.J - directX.adjoint.x) < 1e-12);
      assert.ok(Math.abs(directY.tangent.J - directY.adjoint.y) < 1e-12);
      assert.deepEqual(directX.adjoint, directY.adjoint);
      const dx = (loss(x + step, y) - loss(x - step, y)) / (2 * step);
      const dy = (loss(x, y + step) - loss(x, y - step)) / (2 * step);
      assert.ok(Math.abs(dx - directX.adjoint.x) < 1e-8);
      assert.ok(Math.abs(dy - directY.adjoint.y) < 1e-8);
    }
  }
  assert.deepEqual(differentiate(2, -2, 'x').xBranches, [-2, 4]);
});
