const assert = require('node:assert/strict');
const { test } = require('node:test');
const { eos, frame } = require('../assets/language-model.cjs');

function equalWithin(actual, expected) {
  assert.equal(actual.length, expected.length);
  for (const [index, value] of actual.entries()) {
    assert.ok(Math.abs(value - expected[index]) < 1e-12, value + ' difere de ' + expected[index]);
  }
}

test('Linguagem: a fatorização recupera as nove frequências conjuntas e a perplexidade', () => {
  const counts = [12, 4, 2, 2, 6, 1, 1, 1, 1];
  const initial = frame([], 1, 'full', 0).sampling;
  equalWithin(initial, [3 / 5, 3 / 10, 1 / 10, 0]);
  const pairs = initial.slice(0, eos).flatMap((weight, token) =>
    frame([token], 1, 'full', 0).sampling.slice(0, eos).map(conditional => weight * conditional)
  );
  equalWithin(pairs, counts.map(count => count / 30));
  const loss = -pairs.reduce((sum, probability, index) => sum + counts[index] * Math.log(probability), 0) / 60;
  equalWithin([loss, Math.exp(loss)], [0.8858119778386832, 2.4249526000776527]);
});

test('Linguagem: temperatura muda a massa do núcleo preservando a ordem das probabilidades', () => {
  equalWithin(frame([], 0.5, 'full', 0).sampling, [36 / 46, 9 / 46, 1 / 46, 0]);
  const cold = frame([], 0.25, 'top-p', 0.99);
  equalWithin(cold.tempered, [1296 / 1378, 81 / 1378, 1 / 1378, 0]);
  equalWithin([cold.retained], [1296 / 1378]);
  assert.deepEqual(cold.sampling, [1, 0, 0, 0]);
  assert.equal(cold.next, 0);
  const { sampling: two } = frame([], 0.25, 'top-k', 0);
  equalWithin(two, [16 / 17, 1 / 17, 0, 0]);
  const hot = frame([], 3, 'top-p', 0.99);
  equalWithin(hot.sampling, hot.tempered);
  assert.equal(hot.next, 2);
});

test('Linguagem: o núcleo inclui o símbolo que ultrapassa o limiar e o top-k resolve empates', () => {
  const afterB = frame([1], 1, 'top-p', 0);
  equalWithin([afterB.retained], [8 / 9]);
  equalWithin(afterB.sampling, [1 / 4, 3 / 4, 0, 0]);
  const afterC = frame([2], 1, 'top-k', 0);
  equalWithin([afterC.retained], [2 / 3]);
  assert.deepEqual(afterC.sampling, [1 / 2, 1 / 2, 0, 0]);
});

test('Linguagem: extremos do sorteio respeitam os intervalos e a posição do fim', () => {
  const afterA = frame([0], 1, 'top-p', 0);
  assert.equal(afterA.next, 0);
  assert.equal(frame([0], 1, 'top-p', afterA.sampling[0]).next, 1);
  for (const method of ['full', 'top-k', 'top-p']) {
    const final = frame([0, 1], 1, method, 0);
    assert.deepEqual(final.tempered, [0, 0, 0, 1]);
    assert.deepEqual(final.sampling, final.tempered);
    assert.equal(final.next, eos);
    assert.equal(final.retained, 1);
  }
});

test('Linguagem: os mesmos sorteios produzem percursos diferentes com e sem corte', () => {
  function generate(method) {
    const sequence = [];
    for (const draw of [0.70, 0.90, 0]) sequence.push(frame(sequence, 1, method, draw).next);
    return sequence;
  }
  assert.deepEqual(generate('full'), [1, 2, eos]);
  assert.deepEqual(generate('top-p'), [1, 1, eos]);
});

test('Linguagem: a bancada rejeita entradas fora do domínio', () => {
  for (const prefix of [null, [eos], [0, 1, 2], [-1], [0.5], Array(1)]) {
    assert.throws(() => frame(prefix, 1, 'full', 0), RangeError);
  }
  for (const temperature of [0, -1, 0.1, 3.1, Infinity, NaN]) {
    assert.throws(() => frame([], temperature, 'full', 0), RangeError);
  }
  for (const quantile of [-0.01, 1, Infinity, NaN]) {
    assert.throws(() => frame([], 1, 'full', quantile), RangeError);
  }
  assert.throws(() => frame([], 1, 'unsupported', 0), RangeError);
});
