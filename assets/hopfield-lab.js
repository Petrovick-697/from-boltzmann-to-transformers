(() => {
  'use strict';
  const model = window.HopfieldChapter;
  if (!model || !window.katex) return;
  const bench = document.querySelector('#lab-hopfield [data-hopfield-interactive]');
  if (!bench) return;

  const node = key => bench.querySelector('[data-hopfield-' + key + ']');
  const selector = bench.querySelector('#hopfield-scenario');
  const spins = [...node('spins').querySelectorAll('button')];
  const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const policies = ['cyclic', 'parallel'];
  const vector = state => '(' + state.map(sign => sign === 1 ? '+1' : '-1').join(',') + ')';
  function math(target, tex) {
    window.katex.render(tex, target, { throwOnError: true, strict: 'error', trust: false });
  }
  function fraction(numerator, denominator) {
    if (numerator % denominator === 0) return String(numerator / denominator);
    return (numerator < 0 ? '-' : '') + '\\frac{' + Math.abs(numerator) + '}{' + denominator + '}';
  }

  let network, energyScale, initial, cyclic, parallel, time, lastIndex, samples;

  function draw() {
    const { low, high } = energyScale;
    const end = samples.length - 1;
    const x = index => 57 + 249 * index / Math.max(1, end);
    const y = energy => 134 - 100 * (energy - low) / (high - low);
    for (const policy of policies) {
      node(policy).setAttribute('points', samples.map((sample, i) => x(i) + ',' + y(sample[policy])).join(' '));
    }
    node('cyclic-dot').setAttribute('cx', x(end));
    node('cyclic-dot').setAttribute('cy', y(samples[end].cyclic));
    node('parallel-dot').setAttribute('x', x(end) - 5.5);
    node('parallel-dot').setAttribute('y', y(samples[end].parallel) - 5.5);
    node('start').textContent = time - end;
    node('end').textContent = end > 0 ? time : '';
  }

  function show(policy, state, snapshot) {
    math(node(policy + '-state'), 's=' + vector(state));
    math(node(policy + '-energy'), 'E=' + fraction(snapshot.energy, network.scale));
    const messages = [];
    if (policy === 'cyclic' && lastIndex !== null) messages.push('Índice consultado ' + (lastIndex + 1) + '.');
    if (snapshot.fixed) messages.push('Ponto fixo.');
    if (selector.value === 'recuperacao') {
      if (snapshot.errors === 0) messages.push('Memória recuperada.');
      else if (snapshot.errors === state.length) messages.push('Padrão invertido.');
      else messages.push(snapshot.errors + (snapshot.errors === 1 ? ' sinal difere da memória.' : ' sinais diferem da memória.'));
    } else if (policy === 'parallel' && !snapshot.fixed && time >= 2
        && state.every((sign, i) => sign === initial[i])) {
      messages.push('Retorno à pista no ciclo de período 2.');
    }
    node(policy + '-info').textContent = messages.join(' ');
  }

  function refresh() {
    const cyclicSnapshot = model.analyze(network, cyclic);
    const parallelSnapshot = model.analyze(network, parallel);
    samples.push({ cyclic: cyclicSnapshot.energy, parallel: parallelSnapshot.energy });
    if (samples.length > 9) samples.shift();
    math(node('time'), String(time));
    show('cyclic', cyclic, cyclicSnapshot);
    show('parallel', parallel, parallelSnapshot);
    draw();
  }

  function reset() {
    spins.forEach((button, i) => {
      button.hidden = i >= initial.length;
      if (button.hidden) return;
      const sign = initial[i] === 1 ? '+1' : '-1';
      math(button, sign);
      button.setAttribute('aria-label', 'Sinal ' + (i + 1) + ' da pista, ' + (initial[i] === 1 ? 'mais um' : 'menos um'));
      button.setAttribute('aria-pressed', String(initial[i] !== network.pattern[i]));
    });
    cyclic = [...initial];
    parallel = [...initial];
    time = 0;
    lastIndex = null;
    samples = [];
    refresh();
  }

  function loadScenario() {
    const mode = selector.value;
    network = model.scenarios[mode];
    energyScale = model.energyExtrema(network);
    node('high').textContent = decimal.format(energyScale.high / network.scale);
    node('low').textContent = decimal.format(energyScale.low / network.scale);
    initial = [...network.initial];
    node('reference-label').textContent = mode === 'recuperacao' ? 'Memória armazenada' : 'Estado de referência';
    math(node('pattern'), (mode === 'recuperacao' ? '\\xi=' : '') + vector(network.pattern));
    math(node('weights'), mode === 'recuperacao' ? 'W_{ij}=\\xi_i\\xi_j/5\\ (i\\ne j)' : 'W_{12}=W_{21}=1');
    math(node('bias'), 'b=' + (mode === 'vies' ? '(1/2,0)' : '0'));
    reset();
  }

  selector.addEventListener('change', loadScenario);
  spins.forEach((button, i) => button.addEventListener('click', () => {
    initial[i] *= -1;
    reset();
  }));
  node('step').addEventListener('click', () => {
    lastIndex = time % initial.length;
    cyclic = model.update(network, cyclic, lastIndex);
    parallel = model.update(network, parallel, null);
    time += 1;
    refresh();
  });
  node('reset').addEventListener('click', reset);
  loadScenario();
  bench.hidden = false;
})();
