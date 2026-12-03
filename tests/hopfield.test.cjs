const assert = require('node:assert/strict');
const test = require('node:test');
const { scenarios, analyze, update } = require('../assets/hopfield.cjs');

function states(length) {
  return Array.from({ length: 2 ** length }, (_, mask) =>
    Array.from({ length }, (_, index) => (mask & (1 << index)) ? 1 : -1)
  );
}

test('Hopfield: a variação de energia coincide com o campo local em cada estado e índice', () => {
  for (const network of Object.values(scenarios)) {
    for (const state of states(network.pattern.length)) {
      const before = analyze(network, state);
      let fixedByEveryUpdate = true;
      state.forEach((sign, i) => {
        const next = update(network, state, i);
        const delta = analyze(network, next).energy - before.energy;
        assert.ok(next.every((value, j) => i === j || value === state[j]));
        if (next[i] === sign) assert.equal(delta, 0);
        else {
          assert.equal(delta, -2 * Math.abs(before.fields[i]));
          fixedByEveryUpdate = false;
        }
        if (before.fields[i] === 0) assert.equal(next[i], sign);
      });
      assert.equal(before.fixed, fixedByEveryUpdate);
    }
  }
});

test('Hopfield: uma varredura corrige a maioria na memória de cinco sinais', () => {
  const network = scenarios.recuperacao;
  const size = network.pattern.length;
  for (const initial of states(size)) {
    const { errors } = analyze(network, initial);
    let state = initial;
    for (let i = 0; i < size; i += 1) state = update(network, state, i);
    const expected = errors < size / 2 ? network.pattern : network.pattern.map(sign => -sign);
    assert.deepEqual(state, expected);
    assert.ok(analyze(network, state).fixed);
  }
});

test('Hopfield: ordem cíclica seleciona o destino em um empate global', () => {
  const network = scenarios.ciclo;
  assert.deepEqual(update(network, network.initial, 0), [-1, -1]);
  assert.deepEqual(update(network, network.initial, 1), [1, 1]);
});

test('Hopfield: atualização simultânea admite ciclos com energia constante ou oscilante', () => {
  for (const [network, exactEnergies] of [[scenarios.ciclo, [1, 1]], [scenarios.vies, [1 / 2, 3 / 2]]]) {
    const swapped = update(network, network.initial, null);
    assert.deepEqual(swapped, [-1, 1]);
    assert.deepEqual(update(network, swapped, null), network.initial);
    const energies = [network.initial, swapped].map(state => analyze(network, state).energy / network.scale);
    assert.deepEqual(energies, exactEnergies);
  }
});
