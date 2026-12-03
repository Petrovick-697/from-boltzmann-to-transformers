# Auditoria epistemológica da Introdução

3 de dezembro de 2026 · Unidade 1 · Base examinada **92e4158**

## Arquitetura e identidade editorial

O inventário inicial cobriu as 19 unidades registradas, seus sumários, o
preâmbulo, as convenções de publicação e o
[grafo manual de dependências](../dependencias.json). Na base, o grafo tinha
155 relações, das quais 122 ligavam capítulos distintos. Esse inventário
localiza passagens a examinar e distingue pré-requisitos de antecipações,
analogias e exemplos. O escopo de leitura integral desta rodada foi a
Introdução.

| Capítulos | Problema que organiza o bloco |
| --- | --- |
| 1–6 | Da escolha da medida à construção de uma lei. Flutuações e concentração tornam quantitativa a previsão coletiva. Contagem, entropia e otimização introduzem a seleção de distribuições. |
| 7–12 | Do fluxo microscópico aos ensembles. Conservação e estacionariedade preparam a discussão sobre equilíbrio. Função de partição, covariância e convexidade dão acesso à resposta e às formulações variacionais. |
| 13–14 | Ising introduz interações. As cadeias de Markov separam a definição de uma lei alvo, a escolha de uma dinâmica de amostragem e a convergência. |
| 15–17 | Informação e divergência relativa dão linguagem à inferência. A aprendizagem distingue ajuste e generalização. As redes neurais entram como famílias de funções parametrizadas. |
| 18–19 | A energia de Hopfield controla a atualização e ajuda a caracterizar atratores. A análise estatística da recuperação distingue estabilidade, tamanho de bacia e capacidade. |

Duas rotas merecem acompanhamento nas leituras locais. A primeira vai
da covariância de uma soma à Hessiana do logaritmo da função de partição,
às famílias exponenciais e à informação de Fisher. A segunda vai de Ising
às atualizações de Gibbs e à recuperação em Hopfield. Na segunda rota,
a energia de um estado, a lei de equilíbrio e a regra de atualização
têm papéis diferentes. O roteiro de atenção começa além das 19 unidades
existentes.

A edição usa a mesma fonte LaTeX para o PDF e a página. No PDF, o padrão
é A4, 11 pontos, margens de 25 mm e tipografia Latin Modern. Na web,
as mesmas âncoras sustentam as referências e as fórmulas são entregues
com KaTeX. As bancadas acrescentam experimentos à leitura. Seus resultados
necessários à compreensão do argumento devem aparecer também no texto.

## Leitura integral e reconstruções

Foram examinadas, linha por linha, as linhas 1–275 da versão inicial da
[Introdução](../../tex/sections/00-introducao.tex), além da entrada
[LaTeX do capítulo](../../tex/main.tex), da referência bibliográfica e
da bancada de ocupação. Os capítulos 2, 3, 4, 7 e 8 foram consultados nos
pontos de ligação com a unidade. A intervenção no capítulo 2 se limita
à frase que apresenta as hipóteses no exemplo de Bayes.

| Passagem de origem | Lacuna | Reconstrução e consequência |
| --- | --- | --- |
| §1.1, soma de impulsos e efeito da janela | A expressão era dimensionalmente correta, mas o leitor precisava aceitar que ampliar a janela estabilizaria a leitura. | A face sensível recebe o impulso normal. Na caixa especular sem colisões entre partículas, os impactos de cada partícula se repetem a cada \(2L/u_i\). Particionar a janela em períodos completos e um resto dá um erro de contagem de no máximo um. A cota explícita para o erro de pressão decai como \(1/\tau\) e vale para qualquer fase inicial. A igualdade das pressões médias nas três direções exige iguais energias cinéticas direcionais médias. |
| §1.5, lados independentes e uma moeda comum | As marginais iguais e as flutuações distintas deixavam em aberto o que seria possível concluir se todos os pares também coincidissem. | A paridade fixa permite \(2^{N-k-1}\) completamentos de cada atribuição de \(k<N\) lados. Para \(N\geq3\), isso dá as mesmas leis de pares, média e variância que a preparação independente. Com quatro partículas, a massa central aumenta \(3/8\), as vizinhas perdem \(1/2\), e a faixa de uma a três perde \(1/8\). O condicionamento permite transferir a cota independente com fator dois por uma razão adicional, \(\mathbb P_{\mathrm I}(n\text{ par})=1/2\). |
| §§1.3 e 1.6, dinâmica e pesos | A leitura em um instante e a leitura acumulada durante uma trajetória precisavam ser separadas. Faltava explicar como a lei dos estados muda com o tempo e testar se bastava evoluir a contagem. | A contagem em \(t\) é função do estado naquele instante. A pressão na janela usa a trajetória. Para obter a lei em \(t\), tomam-se os estados iniciais na pré-imagem de cada região. Na mesma posição inicial, velocidades \(+v\) e \(-v\) geram contagens diferentes após \(L/(4v)\). O exemplo explicita a informação necessária para transportar a lei neste modelo. |

O cálculo de pressão usa a transferência cinética de momento apresentada
por Feynman, Leighton e Sands. A contagem com janela de duração finita e a
cota do resto são reconstruções pedagógicas no domínio da caixa especificada.
O modelo dá uma regularidade temporal sem colisões entre partículas. Leis
de preparação, estacionariedade e equilíbrio termodinâmico têm hipóteses
próprias, desenvolvidas nos capítulos correspondentes.
[The Feynman Lectures on Physics, §39–2](https://www.feynmanlectures.caltech.edu/I_39.html#Ch39-S2)

## Decisões para revisão autoral

- A identidade dos impulsos e a lei da paridade são deduções dentro dos
  modelos definidos. A reflexão especular, a ausência de colisões e os
  pesos atribuídos pelos protocolos são hipóteses. A caixa fixa o domínio
  da afirmação sobre pressão. Somar a massa dos estados que produzem
  uma leitura define a distribuição dessa leitura.
- A caixa especular foi escolhida por permitir controlar as bordas da
  janela sem pressupor distribuição de velocidades ou ergodicidade. No
  problema da ocupação, a contagem de completamentos explica a estrutura
  conjunta. A prova por condicionamento explica a cota de cauda.
- A investigação proposta para a bancada pede que o leitor compare a
  barra em \(n=2\) com a faixa \(1\leq n\leq3\), mantendo \(N=4\) e a escala
  vertical fixa. O gráfico e a variância calculados por contagens inteiras
  aparecem nas preparações independente, compartilhada e de paridade.
  A tabela em LaTeX conserva a comparação no PDF e na web sem JavaScript.
  O desenho constitui uma escolha de exposição da obra.

## Consequências para os outros capítulos

A revisão liga a paridade à variância da soma e à cota de concentração.
O fechamento liga a contagem à lei de uma variável, o transporte da lei à
mecânica e a comparação de médias ao capítulo de Liouville. A passagem de
Bayes no capítulo 2 especifica a escolha de dois protocolos, preservando o
espaço de hipóteses e os cálculos do exemplo. O grafo foi atualizado para
163 relações, das quais 130 entre capítulos.

Além dos dois fontes LaTeX e do grafo, foram alterados
[o cálculo de ocupação](../../assets/occupancy.cjs),
[a apresentação interativa](../../assets/lab.js),
[o template da bancada](../../templates/occupancy.html),
[os testes de contagem](../../tests/introducao.test.cjs) e
[os testes de navegador da Introdução](../../scripts/browser-check.cjs).

## Verificação matemática e técnica

- A cota da janela foi deduzida para qualquer fase inicial. Uma conferência
  independente enumerou 7.680 casos com períodos, fases e durações racionais,
  incluindo impactos nos extremos da janela. A lei de ocupação foi
  confrontada com a enumeração de todas as sequências até \(N=12\). Os
  testes verificam a variância exata de cada preparação para \(3\leq N\leq64\).
- Os 19 PDFs foram compilados. O HTML e os recursos foram reproduzidos
  byte a byte. Os 69 testes e as 20 rotinas de navegador passaram. A edição
  web manteve as equações dentro da largura de 320 px. A Introdução foi
  conferida visualmente em suas seis páginas e em telas de 375 e 1440 px.
  No PDF do capítulo 2 foi conferida a página com o exemplo de Bayes.
- A verificação dos PDFs resolveu 375 rótulos, 384 anotações internas
  e 238 entre PDFs. Na web, os cliques da Introdução para os capítulos
  2, 3, 7 e 8 e o retorno de Bayes à bancada chegaram aos destinos
  previstos. A bancada respondeu ao teclado. Com JavaScript desativado,
  as células da tabela em LaTeX conservaram as probabilidades exatas.

## Ponto de retomada

Começar na linha 1 de [A construção matemática da probabilidade](../../tex/sections/01-probabilidade.tex#L1).
A próxima unidade exige leitura integral do capítulo 2, começando pela
passagem dos pesos finitos aos eventos e seguindo até a construção da
probabilidade condicional. A frase modificada em Bayes foi conferida como
consequência da revisão da Introdução. Os capítulos 2 a 19 aguardam
auditoria integral nesta sequência.
