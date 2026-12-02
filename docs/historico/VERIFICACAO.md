# Verificação da introdução — 01/12/2026

Registro da primeira etapa. Consulte também a [verificação do capítulo 2](VERIFICACAO-PROBABILIDADE.md), a [verificação do capítulo 3](VERIFICACAO-FLUTUACOES.md) e a [verificação do capítulo 4](VERIFICACAO-REGULARIDADES.md).

Escopo entregue: somente **Introdução: a necessidade de uma descrição estatística**, com seis subseções. A unidade seguinte não foi escrita. O conteúdo científico foi reconstruído em LaTeX; os arquivos da edição anterior e do curso de Cálculo foram preservados.

## Texto, matemática e bibliografia

- Conferidos o modelo de pressão por transferência de impulso e suas unidades, o significado do microestado clássico, a hipótese explícita de preparação e a distinção entre determinismo e informação incompleta.
- A contagem de quatro partículas foi conferida por enumeração independente: multiplicidades `1, 4, 6, 4, 1`, com os resultados exatos apresentados no LaTeX.
- Os dois modelos da bancada têm as mesmas probabilidades marginais e distribuições conjuntas diferentes. Os testes conferem massa total, simetria, média e variância com aritmética inteira. A enumeração independente cobre todos os registros até doze partículas; os invariantes cobrem todos os tamanhos oferecidos na interface.
- A interpretação da bancada está limitada a distribuições de preparações, sem trajetória ou equilibração simulada. O texto distingue médias de ensemble e temporais e não deriva antecipadamente resultados de concentração, Gibbs ou atenção.
- Referência verificada na edição oficial do Caltech: Feynman, Leighton e Sands, vol. I, capítulo 39, <https://www.feynmanlectures.caltech.edu/I_39.html>, consultada em 01/12/2026. Texto e exemplo de contagem originais; não foi reproduzida a prosa da referência.

Estas conferências não equivalem a revisão científica independente por um pesquisador. O texto continua em revisão autoral e pelos orientadores.

## Compilação e integridade

- Pandoc **3.8.3**, Tectonic **0.15.0**, Node.js **24.22.3** e KaTeX local do curso de Cálculo.
- `build.mjs build`: página e PDF compilados com sucesso do mesmo conjunto LaTeX. PDF A4, **cinco páginas**. O log não contém referências indefinidas, caracteres ausentes ou caixas excedentes.
- As cinco páginas foram renderizadas com Poppler e inspecionadas visualmente: fórmulas, frações, sumário, margens, paginação e referência bibliográfica.
- `build.mjs check`: página e recursos reproduzidos byte a byte; manifesto SHA-256 coerente com fontes e PDF.
- O teste de adulteração modifica uma cópia isolada de um derivado e verifica sua recusa. Os recursos compartilhados de Cálculo são conferidos byte a byte.
- Uma checagem negativa revelou que o modo padrão do leitor pode descartar comandos LaTeX desconhecidos. O build passou a auditar o documento e cada capítulo com `latex+raw_tex` antes da leitura com expansão dos arquivos. O teste de integração com Pandoc real recusa comandos e ambientes desconhecidos e confirma a preservação de texto e matemática reconhecidos.

## Testes executados

| Conferência | Resultado local |
| --- | --- |
| Suíte geral do site | 131 testes aprovados, nenhuma falha |
| Curso de Cálculo | 65 testes aprovados, nenhuma falha |
| Introdução e conversor, após os ajustes finais | 8 testes aprovados, nenhuma falha |
| Reprodução e manifesto da edição | Aprovados |
| Empacotamento preservado do site | Aprovado; 422 arquivos, com a nova página e o PDF em `dist/boltzmann-transformers/edicao/` |
| Validação da skill editorial do projeto | Aprovada pelo validador do skill-creator |

Os cinco testes da introdução também integram a suíte geral; não somar as linhas da tabela como se fossem testes distintos.

Na instalação global de Node.js **24.14.1**, o processo desta suíte encerrou sem diagnóstico de teste, com código nativo `0xC0000409` na execução direta. A causa desse encerramento não foi determinada. A execução com **24.22.3** passou; README e CI desta edição fixam a versão validada.

## Navegador e leitura

Playwright **1.62.1**, Chromium local, rede externa bloqueada durante o teste.

- Larguras de **1440 e 375 px**; dez combinações de controles em cada largura.
- Sem erros de JavaScript ou KaTeX, IDs duplicados, âncoras internas ausentes ou rolagem horizontal da página.
- Fórmulas estáticas cabem na coluna nas duas larguras. Frações dinâmicas usam barras horizontais e numeradores e denominadores legíveis. Denominadores grandes são apresentados exatamente como potências de dois, sem reduzir a fonte.
- A tabela de todas as probabilidades foi aberta no caso de 64 partículas e conferida quanto a recorte horizontal; também foram inspecionadas suas capturas.
- Controles de preparação funcionam por teclado. Resultados têm região de anúncio e valores exatos em tabela; a matemática inclui MathML.
- Com JavaScript desativado, prosa e matemática estática continuam disponíveis; controles indisponíveis ficam ocultos.
- Capturas da abertura e das bancadas em computador e celular foram inspecionadas. Evidências locais em `tmp/boltzmann-introducao/browser/`; resultados em `results.json`.
- A página servida em `http://127.0.0.1:8770/boltzmann-transformers/edicao/` respondeu HTTP 200.

## Limites e publicação

- CI configurada para conferir derivados, testar o conversor, recompilar a introdução e executar seus testes. Não foi executada remotamente nesta etapa; Linux não foi verificado localmente.
- O conjunto TeX é obtido pelo Tectonic e não está espelhado. Não se promete compilação hermética ou PDF binariamente idêntico entre plataformas.
- MathML e estrutura da interface foram verificados; não houve teste com leitor de tela real. O PDF produzido pelo compilador não é um PDF marcado para acessibilidade.
- Fontes tipográficas opcionais do Google têm alternativas locais. A matemática funciona sem rede externa.
- Branch pessoal `codex/boltzmann-introducao`; sem merge, push ou publicação em produção. A nova edição ocupa uma subpasta própria. Nenhuma alteração foi feita nos arquivos originais do curso, no módulo anterior, em `main` ou no upstream.
