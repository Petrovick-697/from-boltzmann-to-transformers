# Auditoria incremental do capítulo 8

**Data** 7 de dezembro de 2026

A unidade retoma o [capítulo 8](../../tex/sections/07-liouville.tex) na
linha 1, a partir do commit local `2a28e63` indicado pelo
[registro da unidade 7](2026-12-07-auditoria-unidade-07.md).
A leitura integral abrangeu as 746 linhas da versão de partida, o
resumo, o modelo da bancada, sua renderização e seus testes. As
passagens relacionadas dos capítulos 3, 4, 5, 7, 9, 12 e 15 foram
consultadas para conferir as dependências e referências.

## Intervenções nas fontes

- **Transporte e conservação.** A equação de continuidade em
  forma fraca ganhou uma expressão explícita, motivada por
  uma lei que pode estar apoiada em uma órbita. A fórmula
  com o jacobiano liga a conservação de probabilidade na
  região móvel ao exemplo compressível. Para Liouville, o
  cálculo da primeira variação de volume explicita a origem
  do traço. A segunda demonstração
  mostra que o fluxo preserva o emparelhamento simplético dos
  deslocamentos tangentes. A identidade de Jacobi do colchete
  de Poisson foi escrita com os cancelamentos das Hessianas.
- **Equilíbrio e tempo de observação.** A tipicidade é formulada
  para leituras e uma preparação especificadas. Com a referência
  estacionária, a identidade das médias dá, por Markov, uma cota
  para a probabilidade de uma trajetória passar uma fração
  escolhida do intervalo fora do conjunto de equilíbrio.
  A estimativa vale em tempo finito e usa a lei da preparação.
- **Ergodicidade e mistura.** A proposição anterior usava
  observáveis limitados. A prova agora agrupa o tempo em blocos
  e trata observáveis integráveis, justificando tanto o limite
  em tempo real como sua identificação em relação à
  sigma-álgebra do fluxo inteiro. O exemplo do par ressonante
  calcula a média temporal de \(q_1q_2\) e mostra por que
  conhecer a partilha de energia ainda deixa a diferença de
  fase como uma variável conservada. O argumento de mistura
  explicita o truncamento que permite densidades iniciais
  integráveis.
- **Resolução da leitura.** A diferença entre as entropias
  medida e fina é deduzida como média das divergências
  condicionais dentro das células. A bancada permite comparar,
  no mesmo instante, a malha fixa e a malha transportada pelo
  fluxo. Em \(T/8\), a primeira registra duas massas iguais
  e fornece \(S_{\mathcal P}/k_{\mathrm B}=-\ln 2\).
  A segunda registra toda a massa na primeira célula e
  fornece \(S_{\mathcal P_t}/k_{\mathrm B}=-\ln 4\).
  A tabela em LaTeX contém os dois casos e o retorno em \(T/4\).

## Dependências

A [rede de referências](../dependencias.json) incorpora a
desigualdade de Markov, a construção microcanônica em faixa e
superfície e a regra da cadeia para a divergência. As duas
remissões do capítulo 9 apontam diretamente para o
contraexemplo dos osciladores e para a expressão da entropia
fina. O capítulo 9 recebeu apenas essas remissões.

O cálculo hamiltoniano foi conferido nas
[notas de David Tong, §§ 4.2–4.4](https://davidtong.org/teaching/classical-dynamics/dynhtml/S4).
A prova usa a forma discreta do
[teorema de Birkhoff em Durrett, § 6.2](https://sites.math.duke.edu/~rtd/PTE/PTE5_011119.pdf#page=343).
A distinção entre a entropia de uma lei e a de uma região
macroscópica foi confrontada com
[Goldstein e Lebowitz](https://arxiv.org/abs/cond-mat/0304251).

## Verificação

Os cálculos foram reconstruídos nas hipóteses indicadas. Para
conferir os exemplos, a evolução de um Hamiltoniano quadrático
acoplado foi calculada por diagonalização em seis instantes.
Os maiores resíduos na forma simplética e no determinante
foram, respectivamente, \(2{,}12\times10^{-15}\) e
\(2{,}66\times10^{-15}\). A quadratura da média do par
ressonante em um período concordou com o valor analítico em
15 casos, com erro máximo de \(1{,}11\times10^{-16}\).
Na bancada, a interseção de arcos contínuos conferiu os pesos
e o ganho de entropia em todas as 289 combinações de ângulos
da malha. O maior desvio no ganho adimensional foi de
\(3{,}89\times10^{-14}\).

- Os 26 capítulos recompilaram e os 95 testes automatizados
  passaram. A verificação dos PDFs resolveu 542 destinos
  científicos, 520 links internos e 362 links entre PDFs.
  Os arquivos web foram reproduzidos byte a byte.
- Passaram as 27 rotinas de navegador. Na bancada foram
  verificadas as 17 posições nas duas
  partições a 320, 360, 375 e 1440 px, incluindo operação
  por teclado e a tabela matemática com JavaScript desativado.
  As equações revistas cabem na largura menor.
- As 11 páginas do capítulo 8 e as páginas 2 e 4 do capítulo 9
  foram inspecionadas em imagem. A conferência do texto extraído
  confirmou a mesma composição nas nove páginas do capítulo 9.
- Foram seguidas por clique 13 remissões científicas e quatro
  links de navegação entre os capítulos 7, 8 e 9.

## Ponto de retomada

A próxima leitura integral começa na linha 1 do
[capítulo 9, O ensemble microcanônico](../../tex/sections/08-microcanonico.tex#L1).
