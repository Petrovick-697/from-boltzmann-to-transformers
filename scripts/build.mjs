import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { documents } from './documents.mjs';

export const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const publicRoot = path.join(sourceRoot, 'dist');
const calculus = path.join(sourceRoot, 'vendor/calculus');
const katexRoot = path.join(sourceRoot, 'vendor/katex');
const katex = createRequire(import.meta.url)(path.join(katexRoot, 'katex.min.js'));
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const portablePath = (root, file) => path.relative(root, file).split(path.sep).join('/');
const transformerRuns = [19, 29, 41].map(seed =>
  path.join(sourceRoot, 'docs', 'experimentos', 'capitulo-29', 'semente-' + seed + '.json'));

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
    .flatMap(entry => {
      const file = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) throw new Error(`Link simbólico inesperado: ${file}`);
      return entry.isDirectory() ? walk(file) : [file];
    });
}

export function inputHashes() {
  const files = ['tex', 'assets', 'templates', 'scripts', 'vendor'].flatMap(dir => walk(path.join(sourceRoot, dir)));
  files.push(path.join(sourceRoot, 'references.bib'), ...transformerRuns);
  return Object.fromEntries(files.sort().map(file => [portablePath(sourceRoot, file), sha256(fs.readFileSync(file))]));
}

function scientificTargets() {
  const tex = path.join(sourceRoot, 'tex');
  return Object.fromEntries(documents.map(document => {
    const targets = new Set();
    function collect(name, ancestors = []) {
      if (ancestors.includes(name)) throw new Error('Inclusão LaTeX circular: ' + name);
      const source = fs.readFileSync(path.join(tex, name), 'utf8');
      // Auditar os comandos explícitos da edição. Pandoc e Tectonic
      // verificam o que cada mecanismo produz a partir dessas declarações.
      for (const [, command, value] of source.matchAll(/^[ \t]*\\(input|label|hypertarget)\{([\w:/.-]+)\}/gm)) {
        if (command === 'input') {
          collect(value.endsWith('.tex') ? value : value + '.tex', [...ancestors, name]);
        } else {
          if (targets.has(value)) throw new Error('Rótulo LaTeX duplicado em ' + document.source + ': ' + value);
          targets.add(value);
        }
      }
    }
    collect(document.source);
    return [document.pdf, [...targets]];
  }));
}

function run(executable, args, cwd, extraEnv = {}, input) {
  const result = spawnSync(executable, args, {
    cwd, input, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, SOURCE_DATE_EPOCH: '1796083200', ...extraEnv },
  });
  if (result.error) throw new Error(`Não foi possível executar ${executable}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${executable} terminou com erro:\n${result.stdout}\n${result.stderr}`);
  if (result.stderr) process.stderr.write(result.stderr);
  return result.stdout.replaceAll('\r\n', '\n');
}

function tool(name, version) {
  const executable = process.env[name.toUpperCase()] || name;
  const actual = run(executable, ['--version'], sourceRoot).split('\n')[0];
  if (!actual.includes(`${name} ${version}`)) throw new Error(`Exigido ${name} ${version}; recebido ${actual}`);
  return executable;
}

export function webFiles() {
  const pandoc = tool('pandoc', '3.8.3');
  const cwd = path.join(sourceRoot, 'tex');
  // raw_tex é desativado por padrão no leitor LaTeX e também desativa a
  // expansão de \input quando ligado. Auditar main e cada capítulo primeiro;
  // só depois ler a árvore completa com a expansão nativa do Pandoc.
  const audit = ['--from=latex+raw_tex', '--to=json', '--lua-filter=../scripts/web.lua', '--fail-if-warnings'];
  for (const document of documents) run(pandoc, [document.source, ...audit], cwd);
  const preamble = fs.readFileSync(path.join(cwd, 'preamble.tex'), 'utf8');
  for (const file of walk(path.join(cwd, 'sections')).filter(file => file.endsWith('.tex'))) {
    run(pandoc, audit, cwd, {}, '\\documentclass{article}\n' + preamble + '\n\\begin{document}\n' + fs.readFileSync(file, 'utf8') + '\n\\end{document}\n');
  }
  // Renderizar nós Math do AST, sem extrair LaTeX ou HTML por regex.
  // A web fica legível com JavaScript desativado e conserva MathML acessível.
  function renderWeb(node) {
    if (Array.isArray(node)) return node.map(renderWeb);
    if (!node || typeof node !== 'object') return node;
    if (node.t === 'Math') {
      const [kind, source] = node.c;
      const displayMode = kind.t === 'DisplayMath';
      const rendered = katex.renderToString(source, { displayMode, throwOnError: true, strict: 'error', trust: false });
      return { t: 'RawInline', c: ['html', `<span class="math ${displayMode ? 'display' : 'inline'}">${rendered}</span>`] };
    }
    if (node.t === 'Link') {
      // O \href usa o destino nomeado no PDF. A edição web usa a mesma âncora.
      const [attributes, , target] = node.c;
      const match = /^([^/#]+\.pdf)#(.+)$/.exec(target[0]);
      if (match) {
        const destination = documents.find(document => document.pdf === match[1]);
        if (!destination) throw new Error('PDF de referência ausente no registro: ' + match[1]);
        target[0] = destination.html + '#' + match[2];
        attributes[1].push('xref');
        attributes[2].push(['target', '_blank'], ['rel', 'noopener noreferrer']);
      }
    }
    return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, renderWeb(value)]));
  }
  const files = { '.nojekyll': Buffer.alloc(0) };
  for (const document of documents) {
    const ast = JSON.parse(run(pandoc, [
      document.source, '--from=latex', '--to=json', '--citeproc', '--bibliography=../references.bib',
      '--metadata=lang:pt-BR', '--metadata=reference-section-title:Referências',
      '--lua-filter=../scripts/web.lua', '--fail-if-warnings',
    ], cwd));
    const metadata = {
      'unit-label': document.label, 'unit-entry': document.entry,
      'unit-read': document.read, 'unit-outline': document.outline, 'unit-pdf': document.pdf,
      'previous-url': document.previous || '', 'previous-label': document.previousLabel || '',
      'next-url': document.next || '', 'next-label': document.nextLabel || '',
    };
    for (const [key, value] of Object.entries(metadata)) ast.meta[key] = { t: 'MetaString', c: value };
    ast.meta['unit-script'] = {
      t: 'MetaList', c: document.scripts.map(script => ({ t: 'MetaString', c: script })),
    };
    ast.meta['edition-home'] = { t: 'MetaBool', c: document.id === 'introducao' };
    ast.meta['edition-units'] = {
      t: 'MetaList',
      c: documents.map(unit => ({
        t: 'MetaMap',
        c: {
          url: { t: 'MetaString', c: unit.html },
          label: { t: 'MetaString', c: unit.label },
          current: { t: 'MetaBool', c: unit.id === document.id },
        },
      })),
    };
    const html = run(pandoc, [
      '--from=json', '--to=html5', '--standalone', '--toc', '--toc-depth=2',
      '--template=../templates/page.html', '--fail-if-warnings',
    ], cwd, {}, JSON.stringify(renderWeb(ast)));
    files[document.html] = Buffer.from(`<!-- GERADO de tex/${document.source}; não editar. -->\n` + html);
  }
  for (const file of ['course.css', 'latex.js']) {
    files['assets/' + file] = fs.readFileSync(path.join(calculus, file));
  }
  files['assets/vendor/calculus/LICENSE'] = fs.readFileSync(path.join(calculus, 'LICENSE'));
  for (const file of walk(katexRoot)) {
    files['assets/vendor/katex/' + portablePath(katexRoot, file)] = fs.readFileSync(file);
  }
  for (const [from, to] of [
    ['edition.css', 'edition.css'], ['occupancy.cjs', 'occupancy.js'], ['lab.js', 'lab.js'],
    ['bayes.cjs', 'bayes.js'], ['bayes-lab.js', 'bayes-lab.js'],
    ['fluctuations.cjs', 'fluctuations.js'], ['fluctuations-lab.js', 'fluctuations-lab.js'],
    ['regularities.cjs', 'regularities.js'], ['regularities-lab.js', 'regularities-lab.js'],
    ['entropy.cjs', 'entropy.js'], ['entropy-lab.js', 'entropy-lab.js'],
    ['variational.cjs', 'variational.js'], ['variational-lab.js', 'variational-lab.js'],
    ['phase-space.cjs', 'phase-space.js'], ['phase-space-lab.js', 'phase-space-lab.js'],
    ['liouville.cjs', 'liouville.js'], ['liouville-lab.js', 'liouville-lab.js'],
    ['microcanonical.cjs', 'microcanonical.js'], ['microcanonical-lab.js', 'microcanonical-lab.js'],
    ['canonical.cjs', 'canonical.js'], ['canonical-lab.js', 'canonical-lab.js'],
    ['partition.cjs', 'partition.js'], ['partition-lab.js', 'partition-lab.js'],
    ['gibbs-inference.cjs', 'gibbs-inference.js'], ['gibbs-inference-lab.js', 'gibbs-inference-lab.js'],
    ['ising.cjs', 'ising.js'], ['ising-lab.js', 'ising-lab.js'],
    ['ising-monte-carlo.cjs', 'ising-monte-carlo.js'],
    ['ising-monte-carlo-lab.js', 'ising-monte-carlo-lab.js'],
    ['information.cjs', 'information.js'], ['information-lab.js', 'information-lab.js'],
    ['learning.cjs', 'learning.js'], ['learning-lab.js', 'learning-lab.js'],
    ['neural.cjs', 'neural.js'], ['neural-lab.js', 'neural-lab.js'],
    ['hopfield.cjs', 'hopfield.js'], ['hopfield-lab.js', 'hopfield-lab.js'],
    ['hopfield-statistics.cjs', 'hopfield-statistics.js'],
    ['hopfield-statistics-lab.js', 'hopfield-statistics-lab.js'],
    ['boltzmann-machine.cjs', 'boltzmann-machine.js'],
    ['boltzmann-machine-lab.js', 'boltzmann-machine-lab.js'],
    ['restricted-boltzmann.cjs', 'restricted-boltzmann.js'],
    ['restricted-boltzmann-lab.js', 'restricted-boltzmann-lab.js'],
    ['dense-memory.cjs', 'dense-memory.js'],
    ['dense-memory-lab.js', 'dense-memory-lab.js'],
    ['continuous-hopfield.cjs', 'continuous-hopfield.js'],
    ['continuous-hopfield-lab.js', 'continuous-hopfield-lab.js'],
    ['attention-memory.cjs', 'attention-memory.js'],
    ['attention-memory-lab.js', 'attention-memory-lab.js'],
    ['attention-scale.cjs', 'attention-scale.js'],
    ['attention-scale-lab.js', 'attention-scale-lab.js'],
    ['position-symmetry.cjs', 'position-symmetry.js'],
    ['position-symmetry-lab.js', 'position-symmetry-lab.js'],
    ['transformer-architecture.cjs', 'transformer-architecture.js'],
    ['transformer-architecture-lab.js', 'transformer-architecture-lab.js'],
    ['language-model.cjs', 'language-model.js'],
    ['language-model-lab.js', 'language-model-lab.js'],
    ['trainable-transformer.cjs', 'trainable-transformer.js'],
    ['trainable-transformer-lab.js', 'trainable-transformer-lab.js'],
    ['neural-tangent.cjs', 'neural-tangent.js'],
    ['neural-tangent-lab.js', 'neural-tangent-lab.js'],
  ]) {
    files['assets/' + to] = fs.readFileSync(path.join(sourceRoot, 'assets', from));
  }
  const checkpoints = Object.fromEntries(transformerRuns.map(file => {
    const run = JSON.parse(fs.readFileSync(file, 'utf8'));
    return [run.config.seed, run.checkpoints];
  }));
  files['assets/trainable-transformer-runs.js'] = Buffer.from(
    'globalThis.TrainableTransformerRuns = ' + JSON.stringify(checkpoints) + ';\n',
  );
  return files;
}

function compilePdf(document) {
  const output = path.join(sourceRoot, 'tmp/pdf', document.id);
  fs.mkdirSync(output, { recursive: true });
  const cache = path.join(output, 'fontcache');
  fs.mkdirSync(cache, { recursive: true });
  const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const config = path.join(output, 'fonts.conf');
  fs.writeFileSync(config, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${xml(output)}</dir><cachedir>${xml(cache)}</cachedir></fontconfig>`);
  // Depois da bibliografia, uma mudança de página no sumário pode exigir mais uma passagem.
  run(tool('tectonic', '0.15.0'), [
    '--reruns', '3', '--keep-logs', '--outdir', output, document.source,
  ], path.join(sourceRoot, 'tex'), { FONTCONFIG_FILE: config });
  const basename = path.basename(document.source, '.tex');
  const log = fs.readFileSync(path.join(output, basename + '.log'), 'utf8');
  if (/undefined references|Citation .* undefined|Overfull \\hbox|Overfull \\vbox|Missing character|Rerun to get cross-references right|Label\(s\) may have changed|multiply defined/.test(log)) {
    throw new Error(`O PDF contém problemas de referências ou diagramação: ${path.join(output, basename + '.log')}`);
  }
  return fs.readFileSync(path.join(output, basename + '.pdf'));
}

function atomicWrite(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const pending = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(pending, data);
    fs.renameSync(pending, file);
  } finally {
    if (fs.existsSync(pending)) fs.unlinkSync(pending);
  }
}

export function build() {
  const inputs = inputHashes();
  const targets = scientificTargets();
  // Só gravar a edição depois que ambos os compiladores concluírem sem erro.
  const outputs = webFiles();
  for (const document of documents) outputs[document.pdf] = compilePdf(document);
  if (JSON.stringify(inputHashes()) !== JSON.stringify(inputs)) {
    throw new Error('Os fontes mudaram durante a compilação. Repita o build.');
  }
  for (const [file, data] of Object.entries(outputs)) atomicWrite(path.join(publicRoot, file), data);
  atomicWrite(path.join(publicRoot, 'build.json'), JSON.stringify({
    schema: 1, tools: { pandoc: '3.8.3', tectonic: '0.15.0' }, inputs,
    outputs: Object.fromEntries(Object.entries(outputs).map(([file, data]) => [file, sha256(data)])),
    targets,
  }, null, 2) + '\n');
  verify();
  console.log('Unidades compiladas: cada página e PDF vêm do mesmo LaTeX.');
}

export function verify(directory = publicRoot) {
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'build.json'), 'utf8'));
  if (manifest.schema !== 1 || documents.some(document => !manifest.outputs[document.html] || !manifest.outputs[document.pdf])) {
    throw new Error('Manifesto incompleto ou incompatível.');
  }
  if (JSON.stringify(manifest.inputs) !== JSON.stringify(inputHashes())) {
    throw new Error('Os fontes mudaram. Recompile a edição antes de usar os derivados.');
  }
  if (JSON.stringify(manifest.targets) !== JSON.stringify(scientificTargets())) {
    throw new Error('O inventário de destinos está ausente ou desatualizado. Recompile a edição.');
  }
  for (const [file, hash] of Object.entries(manifest.outputs)) {
    if (sha256(fs.readFileSync(path.join(directory, file))) !== hash) {
      throw new Error(`Derivado alterado: ${file}`);
    }
  }
  const extras = walk(directory).map(file => portablePath(directory, file))
    .filter(file => file !== 'build.json' && !Object.hasOwn(manifest.outputs, file));
  if (extras.length) throw new Error('Arquivos fora do manifesto em dist: ' + extras.join(', '));
  return manifest;
}

export function check() {
  verify();
  for (const [file, data] of Object.entries(webFiles())) {
    if (!fs.readFileSync(path.join(publicRoot, file)).equals(data)) throw new Error(`Saída não reproduzível: ${file}`);
  }
  console.log('Página e recursos reproduzidos byte a byte. PDF e fontes conferidos por SHA-256.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const mode = process.argv[2] || 'build';
    if (mode === 'build') build();
    else if (mode === 'check') check();
    else if (mode === 'verify') { verify(); console.log('Fontes e derivados íntegros.'); }
    else throw new Error('Uso: build.mjs build|check|verify');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
