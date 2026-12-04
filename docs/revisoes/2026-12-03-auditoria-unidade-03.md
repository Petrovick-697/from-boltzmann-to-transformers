# Auditoria epistemológica de variáveis aleatórias, médias e flutuações

3 de dezembro de 2026 · Unidade 3 · Base examinada **7eb712b**

Foram lidas integralmente as 1.370 linhas da versão inicial do
[capítulo 3](../../tex/sections/02-flutuacoes.tex), a
[entrada LaTeX](../../tex/flutuacoes.tex) e as duas bancadas. As provas
foram reconstruídas e examinadas também em três recortes independentes
de trabalho. Nos outros capítulos, a leitura se concentrou nas
hipóteses e nos destinos das referências usadas nesta unidade.

## O que mudou na construção dos argumentos

| Passagem examinada | Reconstrução e consequência |
| --- | --- |
| §§3.1–3.2, observável e lei | A abertura retoma a preparação por paridade e pergunta o que se perde em duas etapas, primeiro ao escolher um observável e depois ao resumir sua lei por momentos. O texto define a sigma-álgebra da contagem e prova a mensurabilidade do vetor pelas pré-imagens de caixas abertas, o que justifica a composição com funções borelianas. |
| §§3.3–3.4, integração e transferência | A lei que mistura um átomo em zero com a uniforme em $[0,1]$ mostra por que a função de distribuição tem informação que sua derivada perde. O átomo aparece como um salto de altura $\alpha$. No exemplo de convergência pontual, a estimativa em intervalos disjuntos prova que qualquer majorante teria integral infinita. A aditividade, as versões quase certas e as hipóteses de integrabilidade foram revistas. |
| §§3.5–3.8, variância e covariância | A passagem da primeira para a segunda ordem explica quando a média é finita e o desvio quadrático médio é infinito. No oscilador, o fluxo é uma rotação euclidiana nas coordenadas adimensionais. Nas coordenadas físicas ele é conjugado pela transformação de escala. Na mistura da caixa, multiplicar a matriz pelos vetores de soma zero e pela direção da contagem separa as escalas transversal e coletiva. A escolha da preparação compartilhada ainda dá uma cota inferior exata para a cauda da fração de ocupação. |
| §3.9, média e variância condicionais | Alterar uma versão na fibra nula de uma observação preserva todas as integrais que a definem. A prova por truncamento vale agora para qualquer multiplicador mensurável de segundo momento finito. Aplicada à diferença entre duas previsões, ela prova a identidade de erro quadrático e a unicidade quase certa do previsor condicional ótimo. |
| §§3.10–3.11, geradores e gaussiana | O controle exponencial permite integrar a série do gerador por dominada. O logaritmo da série dá o quarto cumulante $m_4-3m_2^2$ no caso centrado. As preparações independente e de paridade para quatro partículas têm a mesma variância, mas cumulantes de quarta ordem iguais a $-1/2$ e $1$. A razão entre termos consecutivos da série de momentos da lognormal mostra que ela diverge para todo argumento não nulo, inclusive onde a esperança exponencial existe. |

O capítulo toma a existência da medida de Lebesgue e o teorema
de Radon–Nikodym como resultados externos. O primeiro é usado
com os localizadores 2.14, 2.68 e 2.69. O segundo é aplicado a
duas medidas finitas obtidas das partes positiva e negativa do
observável. As provas locais de convergência monótona e dominada
foram cotejadas com os resultados 3.11 e 3.31.
[Axler, comprimento de intervalos](https://measure.axler.net/MIRA.pdf#page=35) ·
[medida de Lebesgue](https://measure.axler.net/MIRA.pdf#page=66) ·
[convergência monótona](https://measure.axler.net/MIRA.pdf#page=93) ·
[convergência dominada](https://measure.axler.net/MIRA.pdf#page=107) ·
[Radon–Nikodym](https://measure.axler.net/MIRA.pdf#page=287)

## Bancada e continuidade da obra

A [bancada de observação](../../templates/measurement.html) agora
mostra a decomposição em uma barra de largura fixa, com segmentos
sólido e hachurado rotulados pelas frações exatas. Na mistura, a
fração entre médias vale $a+(1-a)/N$, independentemente do lado
observado. Com $N=4$ e $a=1/2$, a barra mostra $3/8$ dentro das
classes e $5/8$ entre médias. Essas proporções são calculadas a
partir das parcelas de variância da distribuição exata. O modelo
de massas inteiras é o mesmo. A derivação, os valores do exemplo
e a interpretação ficam no LaTeX e podem ser lidos sem a bancada.

A implementação está em [fluctuations-lab.js](../../assets/fluctuations-lab.js)
e [edition.css](../../assets/edition.css), com cobertura em
[fluctuations-browser-check.cjs](../../scripts/fluctuations-browser-check.cjs).
O [grafo de dependências](../dependencias.json) registra a retomada da
paridade e das janelas nulas, a ligação do previsor quadrático com
risco populacional e a passagem aos cumulantes da energia. As âncoras
usadas por capítulos posteriores foram preservadas. A conclusão
abre as perguntas de concentração da média e escala gaussiana do
capítulo seguinte.

## Verificação

- Uma enumeração independente de sequências recuperou os dois
  cumulantes de quarta ordem. Em 72 preparações finitas,
  a aritmética racional conferiu as parcelas da variância e a
  identidade de erro com três previsores em cada preparação.
  As demonstrações no texto dão os resultados gerais.
- Os 19 PDFs foram recompilados. As 20 páginas do capítulo foram
  renderizadas e inspecionadas. O teste de reprodução comparou o
  HTML e os recursos byte a byte, e verificou PDFs e fontes por
  hash. Os 69 testes automatizados passaram.
- As rotinas de navegador conferiram a edição a 320 px e as
  duas bancadas em 135 estados para cada largura de 320, 375
  e 1440 px. Foram verificados o teclado, os estados extremos,
  a leitura sem JavaScript e as duas frações pelos valores
  exatos da fórmula fechada.
- Oito cliques confirmaram destinos entre capítulos, incluindo
  a ida à lei fraca e o retorno à variância de uma soma.
  A validação dos 19 PDFs resolveu 379 rótulos, 387 anotações
  internas e 249 entre arquivos.

## Ponto de retomada

Começar na linha 1 de [Por que as regularidades estatísticas emergem?](../../tex/sections/03-regularidades.tex#L1).
A leitura integral do capítulo 4 deve acompanhar a passagem
da variância da média à concentração e distinguir as hipóteses
da lei fraca das hipóteses do limite central. O primeiro lote
contém as unidades 1 a 5. Esta rodada registra a terceira
unidade localmente.
