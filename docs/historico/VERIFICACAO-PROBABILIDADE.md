# Verificação do capítulo 2 — 01/12/2026

Unidade entregue: **A construção matemática da probabilidade**, em doze subseções, página própria e PDF de treze páginas. A fonte científica está em `tex/sections/01-probabilidade.tex`; `tex/probabilidade.tex` é a entrada compilável. Nenhum capítulo seguinte foi escrito.

## Revisão científica e pedagógica

Foram feitas as cinco passagens de revisão previstas no procedimento de autoria: matemática, encadeamento, didática, evidências e apresentação técnica. Essas leituras foram realizadas pelo mesmo agente e não constituem revisão científica independente.

Conferidos os argumentos da construção finita por pesos, fechamento da sigma-álgebra, existência da sigma-álgebra gerada, consequências dos axiomas, subaditividade e continuidade. Conferidos também a normalização da medida condicionada, os denominadores da regra da cadeia, os critérios de independência, a partição enumerável usada na probabilidade total e a demonstração de Bayes, incluindo hipóteses anteriores de peso zero.

O texto distingue resultado, evento e observável; vazio e nulo; independência de pares e de uma família; independência e independência condicional; verossimilhança e posterior. A dependência induzida por uma contagem fixada é explicada como restrição da descrição condicionada. O modelo não pressupõe lugares discretos nem acrescenta forças entre partículas.

As distribuições conjuntas, marginais e condicionais são desenvolvidas e demonstradas no caso de grandezas de valores finitos. A construção geral de variáveis aleatórias, integrais, densidades e esperança fica para a etapa seguinte.

O único resultado de teoria da medida importado sem demonstração é a existência da medida de comprimento nos borelianos. Isso é declarado no texto e apoiado em Axler, seção 2D, resultado 2.68 e definição 2.69. Foram consultados o PDF oficial do autor, versão de 12/06/2026, e o material oficial de Bertsekas e Tsitsiklis no MIT OpenCourseWare, em particular suas seções 1.3–1.5. Não foi acrescentada narrativa histórica nem copiada a exposição dessas fontes.

## Compilação e apresentação

- Node.js 24.22.3, Pandoc 3.8.3, Tectonic 0.15.0 e os recursos locais de KaTeX preservados do curso de Cálculo.
- As duas unidades compilam a partir de suas entradas LaTeX. O novo capítulo usa o mesmo preâmbulo, fontes e margens, com ambientes de definição e proposição sem numeração. A adaptação do Pandoc preserva essa escolha e os hiperlinks aos resultados.
- O PDF do capítulo possui treze páginas A4. Todas foram renderizadas com Poppler e inspecionadas; foram conferidos fórmulas, frações, quebras, margens, referências, sumário e paginação. A compilação final não apresentou avisos de caixas excedentes, referências indefinidas ou caracteres ausentes. A bibliografia do capítulo alinha os URLs à esquerda para evitar espaçamento irregular.
- `build.mjs check` reproduz ambas as páginas e os recursos byte a byte. O manifesto liga os fontes às páginas, recursos e PDFs.
- O registro `scripts/documents.mjs` seleciona entradas e navegação sem manter ciência fora do LaTeX. O texto e o PDF da introdução foram preservados; a página recebeu navegação para o capítulo 2.

## Testes observados

| Conferência | Resultado |
| --- | --- |
| Suíte geral do site | 136 aprovados, nenhuma falha |
| Curso de Cálculo | 65 aprovados, nenhuma falha |
| Introdução, probabilidade e conversor após os ajustes finais | 14 aprovados, nenhuma falha |
| Reprodução web e manifesto | Aprovados |
| Empacotamento preservado do site | 426 arquivos, incluindo as duas páginas e os dois PDFs |

As suítes se sobrepõem; seus totais não devem ser somados. Os testes do conversor também verificam a rejeição de comandos e ambientes desconhecidos e a preservação de prova, rótulo e hiperlink em proposições sem número.

O modelo da bancada foi comparado com a enumeração independente dos pares protocolo-configuração para todos os nove pesos anteriores e cinco observações disponíveis. As probabilidades são calculadas com inteiros e frações exatas; a posterior recebe estado indefinido quando o denominador é zero. Foram conferidas a conta de Bayes do texto, as probabilidades condicionais das contagens e o contraexemplo de independência apenas por pares.

Evidências locais: `tmp/probabilidade/test-site.log`, `test-calculo.log` e `test-capitulo-final.log`.

## Navegador e limites

Playwright 1.62.1 com Chromium local e rede externa bloqueada: **45 estados em 1440 px e 45 em 375 px**, sem erros de JavaScript, matemática não renderizada, fórmulas largas, IDs duplicados, âncoras ausentes ou rolagem horizontal. Foram conferidos os controles por teclado, a leitura estática sem JavaScript, MathML, referências abertas em nova aba e a conservação do tamanho do texto nas provas. A bancada original da introdução também passou nos vinte estados anteriores.

A inspeção de largura verifica o contêiner interno do KaTeX, além da largura da página. Expressões longas foram distribuídas em linhas na fonte LaTeX para caberem nos blocos, mantendo o tamanho da matemática e as frações horizontais.

Capturas da abertura, da bancada nos casos de observação positiva e nula, e de uma proposição e sua prova foram inspecionadas. Estão em `tmp/probabilidade/browser/`; o resultado automático está em `results.json`.

A interface oferece pesos anteriores em passos de um oitavo, como informa a legenda canônica. A derivação matemática cobre pesos reais em todo o intervalo unitário. Não foram realizados testes com leitor de tela real; o PDF não é marcado para acessibilidade. O conjunto TeX não está espelhado e não se promete identidade binária do PDF entre plataformas. A CI foi atualizada, mas sua execução remota e a plataforma Linux não foram verificadas nesta etapa.

Trabalho em branch pessoal `codex/boltzmann-probabilidade`, sem publicação, push ou merge. A referência de Cálculo, a edição antiga e a branch principal não foram alteradas.
