const assert = require('node:assert/strict');
const test = require('node:test');
const { binaryLoss, frame } = require('../assets/information.cjs');

test('informação: a bancada concorda com a enumeração dos quatro pares do canal', () => {
  for (const actual of [0, 0.01, 0.2, 0.5]) {
    for (const forecast of [0.01, 0.2, 0.5, 0.99]) {
      let mutual = 0;
      let conditional = 0;
      let cross = 0;
      for (const x of [0, 1]) {
        for (const y of [0, 1]) {
          const conditionalProbability = x === y ? 1 - actual : actual;
          const predictedProbability = x === y ? 1 - forecast : forecast;
          const joint = conditionalProbability / 2;
          if (joint === 0) continue;
          mutual += joint * Math.log(4 * joint);
          conditional -= joint * Math.log(conditionalProbability);
          cross -= joint * Math.log(predictedProbability);
        }
      }
      const state = frame(actual, forecast);
      assert.ok(Math.abs(state.entropy - conditional) < 1e-12);
      assert.ok(Math.abs(state.crossEntropy - cross) < 1e-12);
      assert.ok(Math.abs(state.divergence - (cross - conditional)) < 1e-12);
      assert.ok(Math.abs(state.mutualInformation - mutual) < 1e-12);
    }
  }
});

test('informação: previsões calibradas e extremos respeitam as convenções', () => {
  assert.equal(frame(0, 0).mutualInformation, Math.LN2);
  assert.equal(frame(0.5, 0.5).mutualInformation, 0);
  assert.equal(binaryLoss(1, 1), 0);
  assert.equal(binaryLoss(0.2, 0), Infinity);
  assert.equal(binaryLoss(0.2, 1), Infinity);
  assert.throws(() => binaryLoss(0.2, -0.1), RangeError);
  for (const actual of [0, 0.2, 0.5, 1]) {
    assert.equal(frame(actual, actual).divergence, 0);
  }
  assert.ok(frame(0.2, 0.5).divergence > 0);
});
