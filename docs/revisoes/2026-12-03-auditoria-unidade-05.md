# Auditoria epistemológica de combinatória, multiplicidade e entropia

3 de dezembro de 2026 · Unidade 5 · Base examinada **ca6ee42**

Foram lidas integralmente as 792 linhas da versão inicial do
[capítulo 5](../../tex/sections/04-combinatoria.tex), a entrada LaTeX
e a bancada. A revisão refez as provas de contagem, Stirling, agrupamento,
concavidade, máximo e subaditividade. As duas metades do capítulo e
a bancada também foram examinadas em recortes independentes de trabalho.
Nos outros capítulos, a leitura se concentrou nos pontos de ligação.

## Reconstruções e limites

| Passagem examinada | Reconstrução e consequência |
| --- | --- |
| §§5.1–5.3, multiplicidade e massa | O espaço de registro fixa quais configurações são contadas. Uma preparação pode dar peso zero a parte delas. O quociente de duas massas consecutivas identifica as modas binomiais, incluindo o empate quando $(N+1)p$ é inteiro. O máximo da multiplicidade continua dependente apenas da contagem. |
| §5.4, Stirling e a contagem central | O capítulo 4 provou o mesmo limite gaussiano para as preparações independente e par. Para $N$ par, a massa pontual central na preparação par é nula se $N\equiv2\pmod4$ e dobra se $N\equiv0\pmod4$. A aproximação acumulada e a aproximação de uma massa pontual respondem a perguntas diferentes. |
| §5.5, logaritmo da multiplicidade | O prefator de Stirling exige que cada ocupação usada como argumento do fatorial cresça. Na ocupação $(N-1,1)$, aplicar a aproximação ao $1!$ deixa um erro relativo que persiste. A cota logarítmica passa a usar o número $s$ de regiões ocupadas, contando por separadores as $\binom{N+s-1}{s-1}$ composições apoiadas nelas. Funciona também para $s=1$. |
| §5.5, cauda da caixa independente | Dividir a massa sob dois parâmetros cancela a multiplicidade e separa a divergência relativa da correção de tamanho finito. Na cauda equilibrada, a primeira contagem fornece a cota inferior e o número de ocupações fornece a superior. A taxa de decaimento para uma tolerância fixa $\varepsilon$ é $\ln2-h(1/2+\varepsilon)$, até a fronteira $\varepsilon=1/2$. |
| §§5.6–5.10, entropia de uma lei | O logaritmo da multiplicidade é a entropia condicional máxima na classe, atingida sob pesos uniformes. Alterar os pesos de uma classe de tamanho dois muda a entropia da lei e conserva $S_{\mathrm B}$. A paridade perde um bit no registro inteiro, com as mesmas leis das subfamílias próprias. A entropia da contagem é limitada por $\ln(N+1)$ e o logaritmo médio da multiplicidade por partícula tende a $\ln2$ nos dois protocolos. |

A demonstração local de Stirling preserva a aproximação pela
vizinhança gaussiana do máximo e a prova por dominada. A forma geral
da expansão da gama e a versão para medida de Lebesgue foram
conferidas nas referências citadas. [NIST, expansão da gama](https://dlmf.nist.gov/5.11.E3) ·
[Axler, convergência dominada](https://measure.axler.net/MIRA.pdf#page=107)

O capítulo usa logaritmos naturais para a entropia discreta e
identifica separadamente a escolha de macroestado, a medida de
equilíbrio e a unidade de entropia física. [Shannon, §6](https://web.mit.edu/6.441/spring05/reading/shannon1948.pdf#page=10) ·
[Goldstein e Lebowitz, §§2–3](https://arxiv.org/pdf/cond-mat/0304251#page=11) ·
[BIPM, unidade de $k_{\mathrm B}$](https://www.bipm.org/en/si-base-units/kelvin)

## Bancada e navegação

Na [bancada de entropia](../../templates/entropy.html), a diferença
vertical agora pode ser lida em conjunto com a massa da contagem
escolhida sob o viés ajustado $p=k/N$. A identidade
$D_N=-\ln\mathbb P_q(K=k)/N$ explica por que no centro a diferença
por partícula diminui com $N$, mesmo quando a massa central cai.
A contagem continua inteira e exata. As aproximações da massa
e dos logaritmos são sinalizadas. O LaTeX contém a prova e os
valores estáticos.

Foram alterados [o modelo](../../assets/entropy.cjs),
[a apresentação da bancada](../../assets/entropy-lab.js),
[o teste do modelo](../../tests/entropia.test.cjs) e
[a conferência de navegador](../../scripts/entropy-browser-check.cjs).
O [grafo](../dependencias.json) liga a massa central ao limite
sob paridade e a taxa da cauda à cota de concentração. Liga ainda
a divergência à formulação variacional e a distinção física às
convenções microcanônicas.

## Verificação

- Foram reproduzidas em aritmética inteira 2.363 leis de ocupação
  e 550.755 comparações de massa, incluindo a cota pelo número
  de regiões ocupadas. As duas cotas da cauda passaram em 4.160
  comparações exatas. As demonstrações dão os resultados gerais.
- Os 72 testes automatizados passaram. Foram recompilados 19 PDFs,
  com inspeção visual das 12 páginas do capítulo 5. A validação
  de links nos PDFs resolveu 384 rótulos, 391 anotações internas
  e 260 entre arquivos.
- A bancada foi verificada em 41 estados por largura de tela
  (320, 360, 375 e 1440 px), com teclado e leitura sem JavaScript.
  Oito cliques locais conferiram a ligação de ida e volta entre
  os capítulos 4 e 5 e os destinos para paridade, divergência
  relativa e entropia microcanônica.
- A primeira execução do GitHub Actions encontrou uma diferença
  em 320 px no navegador Linux. A função de distribuição da lei
  mista do capítulo 3 foi recomposta em duas colunas para manter
  os mesmos valores dentro da largura disponível.

## Fechamento do primeiro lote

[Introdução](2026-12-03-auditoria-unidade-01.md) ·
[Probabilidade](2026-12-03-auditoria-unidade-02.md) ·
[Variáveis e flutuações](2026-12-03-auditoria-unidade-03.md) ·
[Leis dos grandes números e limite central](2026-12-03-auditoria-unidade-04.md)

Esta revisão completa o lote de cinco capítulos. O próximo ponto
de leitura integral é a linha 1 de
[Estruturas matemáticas para problemas variacionais](../../tex/sections/05-variacional.tex#L1).
A passagem à maximização sobre o simplex deve retomar as distinções
entre conjunto admissível, pesos e restrições.
