const test = require('node:test');
const assert = require('node:assert/strict');
const { sizes, verticalLimit, binaryEntropy, profile } = require('../assets/entropy.cjs');

test('entropia: as multiplicidades correspondem à enumeração de todas as sequências curtas', () => {
  for (let N = 1; N <= 10; N++) {
    const enumerated = Array(N + 1).fill(0n);
    for (let word = 0; word < 2 ** N; word++) {
      const k = [...word.toString(2)].filter(bit => bit === '1').length;
      enumerated[k]++;
    }
    assert.deepEqual(profile(N).map(row => row.multiplicity), enumerated);
  }
});

test('entropia: a soma, a simetria e o máximo são exatos até N = 256', () => {
  let pascal = [1n];
  for (let N = 1; N <= 256; N++) {
    // Verificação por adições no triângulo de Pascal, sem a recorrência multiplicativa do modelo.
    const previous = pascal;
    pascal = Array.from({ length: N + 1 }, (_, k) =>
      (previous[k - 1] ?? 0n) + (previous[k] ?? 0n));
    const counts = profile(N).map(row => row.multiplicity);
    assert.deepEqual(counts, pascal);
    assert.equal(counts.reduce((total, count) => total + count, 0n), 1n << BigInt(N));
    assert.deepEqual(counts, [...counts].reverse());
    const peak = counts[Math.floor(N / 2)];
    assert.ok(counts.every(count => count <= peak));
    assert.equal(counts.filter(count => count === peak).length, N % 2 ? 2 : 1);
  }
});

test('entropia: a aproximação assintótica respeita as cotas uniformes e os extremos', () => {
  const tolerance = 2e-15;
  for (const N of sizes) {
    const rows = profile(N);
    for (const endpoint of [rows[0], rows[N]]) {
      assert.equal(endpoint.multiplicity, 1n);
      assert.equal(endpoint.logPerParticle, 0);
      assert.equal(endpoint.entropy, 0);
      assert.equal(endpoint.gap, 0);
    }
    for (const row of rows) {
      assert.ok(row.logPerParticle >= 0);
      assert.ok(row.entropy <= verticalLimit + tolerance);
      assert.ok(row.gap >= -tolerance);
      assert.ok(row.gap <= Math.log(N + 1) / N + tolerance);
    }
    assert.equal(rows[N / 2].entropy, Math.LN2);
  }
  for (const q of [0.25, 0.5, 0.75]) {
    const gaps = sizes.map(N => profile(N)[N * q].gap);
    assert.ok(gaps.slice(1).every((gap, i) => gap < gaps[i]));
    assert.ok(gaps.at(-1) < 0.015);
  }
});

test('entropia: a diferença de altura recupera a massa na preparação ajustada à ocupação', () => {
  for (const N of sizes) {
    const rows = profile(N);
    assert.equal(rows[0].matchedMass, 1);
    assert.equal(rows[N].matchedMass, 1);
    for (const { k, fraction, multiplicity, matchedMass } of rows) {
      const binomialMass = Number(multiplicity) * fraction ** k * (1 - fraction) ** (N - k);
      assert.ok(Math.abs(matchedMass - binomialMass) < 2e-14);
    }
  }
  assert.ok(Math.abs(profile(4)[2].matchedMass - 3 / 8) < 2e-15);
  assert.ok(profile(16)[8].matchedMass < profile(4)[2].matchedMass);
});

test('entropia: aceita as fronteiras do simplex e rejeita entradas inválidas', () => {
  for (const q of [NaN, Infinity, -0.01, 1.01, '0.5', null]) {
    assert.throws(() => binaryEntropy(q), RangeError);
  }
  for (const N of [NaN, Infinity, 0, 257, 2.5, '4', null]) {
    assert.throws(() => profile(N), RangeError);
  }
  assert.equal(binaryEntropy(0), 0);
  assert.equal(binaryEntropy(1), 0);
  assert.equal(binaryEntropy(0.5), Math.LN2);
});
