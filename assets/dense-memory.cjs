(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DenseMemory = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const size = 9;
  const signs = negativeSites => Array.from({ length: size }, (_, i) => negativeSites.includes(i + 1) ? -1 : 1);
  const memories = [signs([]), signs([1, 2, 3]), signs([1, 4, 5]), signs([1, 6, 7])];
  const cue = signs([1]);
  // Omitir os fatores positivos comuns preserva os campos normalizados e as decisões.
  const weights = new Map([
    ['quadratic', overlap => overlap],
    ['quartic', overlap => overlap ** 3 + overlap],
    ['exponential', overlap => Math.exp(overlap / 2)],
  ]);

  function example(potential) {
    const weight = weights.get(potential);
    const sites = cue.map((original, site) => {
      const terms = memories.map(memory => {
        const overlap = memory.reduce((total, sign, index) => total + (index === site ? 0 : sign * cue[index]), 0);
        return memory[site] * weight(overlap);
      });
      const scale = terms.reduce((sum, value) => sum + Math.abs(value), 0);
      const total = terms.reduce((sum, value) => sum + value, 0);
      return {
        contributions: terms.map(value => value / scale),
        field: total / scale,
        decision: Math.sign(total) || original,
      };
    });
    return {
      sites,
      distance: sites.filter((site, index) => site.decision !== memories[0][index]).length,
    };
  }

  return { example };
});
