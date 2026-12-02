// Metadados de navegação; a ciência e os resumos permanecem nos documentos LaTeX.
export const documents = Object.freeze([
  Object.freeze({
    id: 'introducao', source: 'main.tex', html: 'index.html', pdf: 'introducao.pdf',
    scripts: Object.freeze(['occupancy.js', 'lab.js']),
    label: 'Introdução', entry: 'sec:introducao', read: 'Ler a introdução', outline: 'Nesta introdução',
    next: 'probabilidade.html', nextLabel: 'A construção matemática da probabilidade',
  }),
  Object.freeze({
    id: 'probabilidade', source: 'probabilidade.tex', html: 'probabilidade.html', pdf: 'probabilidade.pdf',
    scripts: Object.freeze(['bayes.js', 'bayes-lab.js']),
    label: 'Capítulo 2 · Probabilidade', entry: 'sec:probabilidade', read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'index.html', previousLabel: 'Introdução',
    next: 'flutuacoes.html', nextLabel: 'Variáveis aleatórias, médias e flutuações',
  }),
  Object.freeze({
    id: 'flutuacoes', source: 'flutuacoes.tex', html: 'flutuacoes.html', pdf: 'flutuacoes.pdf',
    scripts: Object.freeze(['fluctuations.js', 'fluctuations-lab.js']),
    label: 'Capítulo 3 · Médias e flutuações', entry: 'sec:flutuacoes', read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'probabilidade.html', previousLabel: 'A construção matemática da probabilidade',
    next: 'regularidades.html', nextLabel: 'Por que as regularidades estatísticas emergem?',
  }),
  Object.freeze({
    id: 'regularidades', source: 'regularidades.tex', html: 'regularidades.html', pdf: 'regularidades.pdf',
    scripts: Object.freeze(['occupancy.js', 'regularities.js', 'regularities-lab.js']),
    label: 'Capítulo 4 · Regularidades estatísticas', entry: 'sec:regularidades',
    read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'flutuacoes.html', previousLabel: 'Variáveis aleatórias, médias e flutuações',
    next: 'combinatoria.html', nextLabel: 'Combinatória, multiplicidade e entropia',
  }),
  Object.freeze({
    id: 'entropia', source: 'combinatoria.tex', html: 'combinatoria.html', pdf: 'entropia.pdf',
    scripts: Object.freeze(['entropy.js', 'entropy-lab.js']),
    label: 'Capítulo 5 · Combinatória e entropia', entry: 'sec:combinatoria',
    read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'regularidades.html', previousLabel: 'Por que as regularidades estatísticas emergem?',
    next: 'variacional.html', nextLabel: 'Estruturas matemáticas para problemas variacionais',
  }),
  Object.freeze({
    id: 'variacional', source: 'variacional.tex', html: 'variacional.html', pdf: 'variacional.pdf',
    scripts: Object.freeze(['variational.js', 'variational-lab.js']),
    label: 'Capítulo 6 · Estruturas variacionais', entry: 'sec:variacional',
    read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'combinatoria.html', previousLabel: 'Combinatória, multiplicidade e entropia',
    next: 'mecanica.html', nextLabel: 'Da mecânica microscópica à descrição estatística',
  }),
  Object.freeze({
    id: 'mecanica', source: 'mecanica.tex', html: 'mecanica.html', pdf: 'mecanica.pdf',
    scripts: Object.freeze(['phase-space.js', 'phase-space-lab.js']),
    label: 'Capítulo 7 · Mecânica microscópica', entry: 'sec:mecanica',
    read: 'Ler o capítulo', outline: 'Neste capítulo',
    previous: 'variacional.html', previousLabel: 'Estruturas matemáticas para problemas variacionais',
  }),
]);
