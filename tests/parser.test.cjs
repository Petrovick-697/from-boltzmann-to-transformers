/* Teste de integração com Pandoc real; executar com PANDOC configurado. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const cwd = path.resolve(__dirname, '../tex');

function read(body) {
  const result = spawnSync(process.env.PANDOC || 'pandoc', [
    '--from=latex+raw_tex', '--to=json', '--lua-filter=../scripts/web.lua', '--fail-if-warnings',
  ], { cwd, encoding: 'utf8', input: `\\documentclass{article}\n\\begin{document}\n${body}\n\\end{document}\n` });
  if (result.error) throw result.error;
  return result;
}

test('conversão: comando científico desconhecido interrompe a leitura', () => {
  const result = read('Texto antes. \\comandoSemConversao{sentinela} Texto depois.');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /LaTeX não convertido.*comandoSemConversao/);
});

test('conversão: ambiente desconhecido não descarta seu conteúdo', () => {
  const result = read('\\begin{ambienteSemConversao}sentinela\\end{ambienteSemConversao}');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /LaTeX não convertido.*ambienteSemConversao/);
});

test('conversão: texto e matemática reconhecidos permanecem na árvore', () => {
  const result = read('Texto preservado. \\(\\frac{7}{8}\\)');
  assert.equal(result.status, 0, result.stderr);
  const ast = JSON.parse(result.stdout);
  assert.ok(ast.blocks.length > 0);
  assert.ok(JSON.stringify(ast).includes('preservado.'));
  assert.ok(JSON.stringify(ast).includes('Math'));
});

test('conversão: proposições sem número preservam prova, rótulo e hiperlink', () => {
  const result = read('\\newtheorem*{proposition}{Proposição}\n\\begin{proposition}[Normalização]\\label{prop:fixture}\\(P(A)=1\\).\\end{proposition}\n\\begin{proof}\\(1=1\\).\\end{proof}\n\\hyperref[prop:fixture]{resultado}');
  assert.equal(result.status, 0, result.stderr);
  const ast = JSON.parse(result.stdout);
  const proposition = ast.blocks.find(block => block.t === 'Div' && block.c[0][1].includes('proposition'));
  assert.ok(proposition);
  assert.equal(proposition.c[1][0].c[0].c.length, 1);
  const proof = ast.blocks.find(block => block.t === 'Div' && block.c[0][1].includes('proof'));
  assert.ok(proof);
  assert.ok(JSON.stringify(proof).includes('Math'));
  assert.ok(JSON.stringify(ast).includes('#prop:fixture'));
});
