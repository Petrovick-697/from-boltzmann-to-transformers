-- O leitor LaTeX do Pandoc é o único parser. Comandos perdidos interrompem o build.
-- Estes comandos de apresentação têm equivalentes explícitos na saída web:
-- metadados no cabeçalho, sumário do writer e bibliografia do citeproc.
local presentation = {
  ['\\maketitle'] = true,
  ['\\tableofcontents'] = true,
  ['\\bibliographystyle{plainnat}'] = true,
  ['\\bibliography{../references}'] = true,
  ['\\setcounter{section}{1}'] = true,
  ['\\setcounter{section}{2}'] = true,
  ['\\setcounter{section}{3}'] = true,
  ['\\setcounter{section}{4}'] = true,
  ['\\setcounter{section}{5}'] = true,
  ['\\setcounter{section}{6}'] = true,
  ['\\setcounter{section}{7}'] = true,
  ['\\setcounter{section}{8}'] = true,
  ['\\setcounter{section}{9}'] = true,
  ['\\setcounter{section}{10}'] = true,
  ['\\setcounter{section}{11}'] = true,
  ['\\setcounter{section}{12}'] = true,
  ['\\setcounter{section}{13}'] = true,
  ['\\setcounter{section}{14}'] = true,
  ['\\setcounter{section}{15}'] = true,
  ['\\setcounter{section}{16}'] = true,
  ['\\setcounter{section}{17}'] = true,
  ['\\setcounter{section}{18}'] = true,
  ['\\setcounter{section}{19}'] = true,
  ['\\setcounter{section}{20}'] = true,
  ['\\setcounter{section}{21}'] = true,
  ['\\setcounter{section}{22}'] = true,
  ['\\setcounter{section}{23}'] = true,
  ['\\setcounter{section}{24}'] = true,
  ['\\setcounter{section}{25}'] = true,
  ['\\setcounter{section}{26}'] = true,
  ['\\setcounter{section}{27}'] = true,
  ['\\setcounter{section}{28}'] = true,
  ['\\setcounter{section}{29}'] = true,
  ['\\phantomsection'] = true,
}
-- A auditoria raw_tex não expande \input. Este capítulo é auditado à parte
-- pelo build; a leitura definitiva expande o arquivo com o leitor nativo.
local audited_inputs = {
  ['\\input{sections/00-introducao}'] = true,
  ['\\input{sections/01-probabilidade}'] = true,
  ['\\input{sections/02-flutuacoes}'] = true,
  ['\\input{sections/03-regularidades}'] = true,
  ['\\input{sections/04-combinatoria}'] = true,
  ['\\input{sections/05-variacional}'] = true,
  ['\\input{sections/06-mecanica}'] = true,
  ['\\input{sections/07-liouville}'] = true,
  ['\\input{sections/08-microcanonico}'] = true,
  ['\\input{sections/09-canonico}'] = true,
  ['\\input{sections/10-particao}'] = true,
  ['\\input{sections/11-principios-variacionais}'] = true,
  ['\\input{sections/12-ising}'] = true,
  ['\\input{sections/13-monte-carlo}'] = true,
  ['\\input{sections/14-informacao}'] = true,
  ['\\input{sections/15-aprendizagem}'] = true,
  ['\\input{sections/16-redes-neurais}'] = true,
  ['\\input{sections/17-hopfield}'] = true,
  ['\\input{sections/18-hopfield-estatistica}'] = true,
  ['\\input{sections/19-maquinas-boltzmann}'] = true,
  ['\\input{sections/20-maquinas-boltzmann-restritas}'] = true,
  ['\\input{sections/21-memorias-associativas-densas}'] = true,
  ['\\input{sections/22-hopfield-continuo}'] = true,
  ['\\input{sections/23-memoria-atencao}'] = true,
  ['\\input{sections/24-mecanismo-atencao}'] = true,
  ['\\input{sections/25-simetrias-posicoes}'] = true,
  ['\\input{sections/26-arquitetura-transformer}'] = true,
  ['\\input{sections/27-modelos-de-linguagem}'] = true,
  ['\\input{sections/28-transformer-treinavel}'] = true,
  ['\\input{sections/29-fisica-estatistica-redes}'] = true,
}
function Div(el)
  local labs = {
    ['lab-ocupacao'] = 'occupancy', ['lab-bayes'] = 'bayes',
    ['lab-flutuacoes'] = 'fluctuations', ['lab-medida'] = 'measurement',
    ['lab-regularidades'] = 'regularities', ['lab-entropia'] = 'entropy',
    ['lab-variacional'] = 'variational', ['lab-fases'] = 'phase-space',
    ['lab-liouville'] = 'liouville', ['lab-microcanonico'] = 'microcanonical',
    ['lab-canonico'] = 'canonical', ['lab-particao'] = 'partition',
    ['lab-principios-variacionais'] = 'gibbs-inference', ['lab-ising'] = 'ising',
    ['lab-monte-carlo'] = 'ising-monte-carlo', ['lab-informacao'] = 'information',
    ['lab-aprendizagem'] = 'learning', ['lab-xor'] = 'neural-xor',
    ['lab-diferenciacao'] = 'neural-differentiation', ['lab-hopfield'] = 'hopfield',
    ['lab-sinal-ruido-hopfield'] = 'hopfield-statistics',
    ['lab-maquina-boltzmann'] = 'boltzmann-machine',
    ['lab-divergencia-contrastiva'] = 'restricted-boltzmann',
    ['lab-memoria-densa'] = 'dense-memory',
    ['lab-hopfield-continuo'] = 'continuous-hopfield',
    ['lab-memoria-atencao'] = 'attention-memory',
    ['lab-escala-atencao'] = 'attention-scale',
    ['lab-simetrias-posicoes'] = 'position-symmetry',
    ['lab-arquitetura-transformer'] = 'transformer-architecture',
    ['lab-modelos-de-linguagem'] = 'language-model',
    ['lab-transformer-treinavel'] = 'trainable-transformer',
    ['lab-linearizacao-redes'] = 'neural-tangent'
  }
  if labs[el.identifier] then
    local kind = labs[el.identifier]
    local f = assert(io.open('../templates/' .. kind .. '.html', 'r'))
    local controls = f:read('*a')
    f:close()
    -- Preservar os nós científicos (inclusive Math) para renderização no build.
    return pandoc.Div({
      pandoc.Div(el.content, pandoc.Attr('', {'occupancy-caption'})),
      pandoc.RawBlock('html', controls)
    }, pandoc.Attr(el.identifier, {'occupancy-bench', kind .. '-bench'}))
  end
  -- O leitor numera até ambientes estrelados. As definições desta edição
  -- são sem número; manter o nome e o título, removendo só o contador gerado.
  local names = { definition = 'Definição', proposition = 'Proposição' }
  for _, class in ipairs(el.classes) do
    if names[class] and el.content[1] and el.content[1].t == 'Para' then
      local first = el.content[1].content[1]
      if first and first.t == 'Strong' then first.content = {pandoc.Str(names[class])} end
    end
    if class == 'proof' and el.content[1] and el.content[1].t == 'Para' then
      local first = el.content[1].content[1]
      if first and first.t == 'Emph' then first.content = {pandoc.Str('Demonstração.')} end
    end
  end
  return el
end

function Link(el)
  if el.attributes['reference-type'] or el.target:match('^#def:') or el.target:match('^#prop:') then
    el.attributes.target = '_blank'
    el.attributes.rel = 'noopener noreferrer'
    el.classes:insert('xref')
  end
  return el
end

function RawBlock(el)
  if (el.format == 'latex' or el.format == 'tex') and audited_inputs[el.text] then return {} end
  if (el.format == 'latex' or el.format == 'tex') and presentation[el.text] then return {} end
  if el.format == 'latex' or el.format == 'tex' then error('LaTeX não convertido: ' .. el.text) end
end

function RawInline(el)
  if el.format == 'latex' or el.format == 'tex' then
    -- raw_tex conserva citações, rótulos e hiperlinks. Aceitar somente os
    -- nós estruturados reconhecidos pelo leitor; preservar o texto dos links.
    local parsed = pandoc.read(el.text, 'latex')
    if #parsed.blocks == 1 and parsed.blocks[1].t == 'Para' then
      local content = parsed.blocks[1].content
      if #content == 1 and content[1].t == 'Cite' then return content end
      if #content == 1 and content[1].t == 'Span' and content[1].identifier ~= ''
          and content[1].attributes.label == content[1].identifier then return content end
      if #content == 1 and content[1].t == 'Link' then return {Link(content[1])} end
    end
    error('LaTeX não convertido: ' .. el.text)
  end
end
