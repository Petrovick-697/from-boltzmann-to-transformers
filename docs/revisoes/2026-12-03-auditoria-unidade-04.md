# Auditoria epistemológica da lei dos grandes números e do limite central

3 de dezembro de 2026 · Unidade 4 · Base examinada **f3a5c57**

Foram lidas integralmente as 932 linhas da versão inicial do
[capítulo 4](../../tex/sections/03-regularidades.tex), além da
[entrada LaTeX](../../tex/regularidades.tex) e da bancada. Foram
reconstruídas as provas de Markov, Chebyshev, das leis dos grandes
números, do limite central e da concentração. Três recortes também
receberam leituras independentes de trabalho. Nos capítulos vizinhos,
a leitura se restringiu às dependências, aos exemplos retomados e
aos destinos das referências.

## Reconstruções e limites

| Passagem examinada | Reconstrução e consequência |
| --- | --- |
| §§4.1–4.4, variância e lei fraca | A prova por corte fornece duas parcelas explícitas para a probabilidade de erro. A cauda fica uniforme em $N$ e é controlada primeiro. Depois, com o corte fixo, a parcela de variância decai. A prova só usa independência par a par para anular as covariâncias dos termos truncados. |
| §4.5, lei forte | A versão anterior citava a lei forte geral e demonstrava apenas o caso da caixa por concentração exponencial. Agora o critério de eventos somáveis é demonstrado e usado para provar a lei forte sob integrabilidade e independência par a par. Cortes na própria escala dos tamanhos geométricos tornam somáveis tanto a chance de algum termo ser cortado como a chance de a média truncada se afastar. A monotonicidade das somas não negativas interpola os tamanhos intermediários. Uma família enumerável de razões geométricas que tendem a um permite fechar a prova no mesmo evento de probabilidade um. |
| §4.6, funções características e suavização | A expansão binomial explicita a majorante que permite passar ao limite com números complexos. Na etapa com ruído gaussiano, a diferença integrada entre as transformadas controla o erro de densidade uniformemente. Para obter probabilidades acumuladas, o erro dentro do intervalo e as duas caudas omitidas são controlados em etapas. O controle das caudas é o que autoriza estender a integral até menos infinito. |
| §§4.7–4.8, concentração e escala | A cota exponencial supera a de Chebyshev para tolerância fixa e tamanho suficientemente grande. A afirmação genérica anterior contradizia o próprio exemplo com $N=16$ e tolerância $1/4$, em que Chebyshev dá $1/4$ e a cota exponencial dá $2e^{-2}$. A soma geométrica agora explicita uma cota para a chance de algum desvio após um tamanho escolhido. |
| §§4.9–4.10, dependência e lei limite | Compartilhar os primeiros $N-1$ sorteios e ajustar apenas o último realiza as leis independente e de paridade no mesmo espaço. As contagens diferem em no máximo uma unidade e a diferença padronizada é no máximo $2/\sqrt N$. Isso transfere o limite gaussiano apesar da restrição de paridade. O argumento identifica a construção usada na convergência quase certa. Na mistura com peso fixo de preparação compartilhada, há massa que sai de qualquer janela fixa na escala independente. No exemplo dos sinais, amplitudes comuns e amplitudes independentes dão as mesmas marginais e covariâncias, mas limites diferentes. |

O teorema de Etemadi sustenta a versão para pares independentes. A
reconstrução local usa o mesmo corte para todos os termos de cada
soma na subsequência. Durrett dá outra prova para independência
mútua, por convergência de séries. As duas estratégias têm
hipóteses distintas.
[Etemadi, teorema 1](https://dornsife.usc.edu/sergey-lototsky/wp-content/uploads/sites/211/2025/10/SLLN-Etemadi-original.pdf) ·
[Durrett, teorema 2.5.10](https://sites.math.duke.edu/~rtd/PTE/PTE5_011119.pdf#page=94)

Na prova do limite central, a construção da medida produto e os
teoremas de Tonelli e Fubini continuam como resultados externos.
O capítulo explicita por que as medidas são sigma-finitas e por
que os integrandos satisfazem as hipóteses de cada troca.
[Axler, medida produto](https://measure.axler.net/MIRA.pdf#page=141) ·
[Tonelli](https://measure.axler.net/MIRA.pdf#page=144) ·
[Fubini](https://measure.axler.net/MIRA.pdf#page=147)

## Bancada e referências da obra

A [bancada](../../templates/regularities.html) alterna entre a mistura
e a contagem par com as mesmas escalas. No regime de paridade, a
probabilidade exata é calculada nos valores pares e a cota exponencial
é multiplicada por dois, com teto de um. Com $N=4$ e tolerância
$1/4$, as caudas independente e de paridade são $5/8$ e $1/4$.
A borda pertence ao evento de desvio. O exemplo consta do LaTeX,
que conserva as contas na leitura em PDF e sem JavaScript.

Foram alterados [o modelo de contagem](../../assets/regularities.cjs),
[o controle da bancada](../../assets/regularities-lab.js),
[a folha de estilos](../../assets/edition.css),
[os testes do modelo](../../tests/regularidades.test.cjs) e
[os testes de navegador](../../scripts/regularities-browser-check.cjs).
O [grafo](../dependencias.json) registra as conexões com a paridade
da Introdução, a continuidade da probabilidade, o exemplo de
segundo momento infinito e a aproximação de Stirling. A versão
da lei forte usada na aprendizagem e a versão do limite central
usada em Hopfield seguem disponíveis nas mesmas âncoras.

## Verificação

- Foram refeitas as duas estimativas geométricas da prova forte e
  conferidas suas somas parciais em 292 casos. Uma enumeração do
  acoplamento percorreu as 131.070 sequências até $N=16$ e verificou
  o deslocamento da contagem e a desigualdade de caudas.
- A edição recompilou os 19 PDFs. As 14 páginas do capítulo foram
  inspecionadas, incluindo as mudanças finais de quebra de equação.
  A reprodução verificou HTML e recursos byte a byte e PDFs e
  fontes por hash. Os 71 testes automatizados passaram.
- Foram conferidos 420 estados da bancada em cada largura de 320,
  375 e 1440 px. O controle funciona por teclado, preserva o peso
  ao retornar à mistura e tem o exemplo em LaTeX como leitura
  estática sem JavaScript. Em 320 px, os controles empilhados e
  as quebras adicionais preservam a leitura.
- Os 11 cliques verificados chegaram aos destinos do grafo e do texto,
  incluindo os links internos para os eventos somáveis e os retornos
  do capítulo 5 à concentração. A validação dos PDFs resolveu 381
  rótulos, 391 anotações internas e 255 entre arquivos.

## Ponto de retomada

Começar na linha 1 de [Combinatória, multiplicidade e entropia](../../tex/sections/04-combinatoria.tex#L1).
A próxima leitura integral deve acompanhar a passagem da massa
de uma faixa para a multiplicidade de uma contagem exata e
examinar o domínio da aproximação de Stirling. O primeiro lote
contém os capítulos 1 a 5. A publicação fica para o fechamento
do quinto capítulo.
