# Auditoria incremental do capítulo 12

**Data** 10 de dezembro de 2026

A leitura começou na linha 1 do [capítulo 12](../../tex/sections/11-principios-variacionais.tex#L1),
na base `c3393cc`, conforme o
[registro da unidade 11](2026-12-10-auditoria-unidade-11.md).
Foram examinadas as 845 linhas da versão de partida, o resumo,
o modelo da bancada, sua interface e os testes.

## Intervenções nas fontes

- **Entropia da lei e entropia do macroestado.** A decomposição
  por regiões agora explicita o máximo a probabilidades
  macroscópicas fixas. A divergência de cada lei condicional em
  relação à uniforme da região mede o déficit em relação a esse
  máximo. No exemplo com regiões de tamanhos um e três, a lei
  uniforme sobre os microestados dá pesos \(1/4\) e \(3/4\) às
  regiões.
- **Energia livre e Gibbs.** A dedução anterior substituía
  diretamente a lei canônica na divergência. A nova prova
  subtrai o plano tangente do funcional e mostra por que a
  energia, que é linear na lei, desaparece do resíduo. Em
  \(p^\beta\) o plano tangente é constante no simplex e o
  resíduo é exatamente o excesso de energia livre. A aplicação
  ao campo médio identifica o erro gerado pela restrição a
  uma família de leis produto.
- **Potenciais e inclinações.** A transformação de Legendre
  é explicada pela condição de suporte à curva \(U(S)\).
  Dois contatos com entropias distintas impedem que \(F\)
  seja diferenciável em \(T\). Para o problema microscópico
  com média de energia prescrita, o multiplicador é a
  inclinação de \(s(u)\) e sua derivada é o inverso negativo
  da variância. A comparação com a média uniforme explicita
  o domínio correspondente a temperatura positiva finita.
- **Inferência e contagem.** A bancada comparava as duas leis
  para uma mesma média. Agora também permite impor à
  inferência o conjunto de níveis acessíveis ao composto. Em
  \(N_R=2\), impor o corte dá pesos \(4/5,1/5,0\) nas duas
  leis. Em \(N_R=4\), os três estados são acessíveis e a
  razão \(p(0)p(2)/p(1)^2\) vale \((15/16)^5\) na contagem
  e um na lei inferida. Seu logaritmo, quando há três pesos
  positivos, distingue a curvatura do banho de um corte
  de suporte. A série inferida e sua legenda usam o traço
  descontínuo das comparações da edição.
- **Famílias exponenciais e dualidade.** A prova do suporte
  do máximo exibe o ganho de entropia ao abrir um peso nulo.
  O conjugado do log-normalizador é o menor \(D(p\Vert r)\)
  compatível com a média. Na fronteira, uma direção normal
  à face afasta os estados que a média exclui e recupera o
  valor do conjugado em limite. A escala da log-sum-exp
  conecta essa estrutura à concentração da softmax.

## Dependências

A [rede conceitual](../dependencias.json) liga as novas
fórmulas ao reservatório finito, às flutuações, ao campo
médio de Ising, à perda logarítmica e à atenção. Os capítulos
15 e 24 receberam remissões aos pontos exatos da dualidade.
A prova de Gibbs recupera o cálculo contínuo do capítulo 11,
com a mesma medida de referência.

A formulação por máxima entropia foi conferida no artigo de
Jaynes. [Information Theory and Statistical Mechanics](https://doi.org/10.1103/PhysRev.106.620)

A conjugação em famílias exponenciais e a da log-sum-exp
foram confrontadas com as respectivas fontes. [Wainwright e Jordan, teorema 3.4](https://people.eecs.berkeley.edu/~jordan/sail/readings/wainwright-jordan-fnt.pdf) · [Boyd e Vandenberghe, exemplo 3.25](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf#page=107)

As diferenciais dos potenciais foram comparadas às
[notas de David Tong, § 4.4](https://davidtong.org/teaching/statistical-physics/statmechhtml/S4).

## Verificação matemática

- Para três energias \(E=(-0{,}8,0{,}1,3{,}1)\) e leis com
  e sem zeros, o cálculo direto do funcional conferiu a
  identidade do plano tangente e a diferença canônica,
  com desvio absoluto inferior a \(1{,}2\times10^{-15}\)
  nas unidades numéricas adotadas.
- Em seis parâmetros \(\beta\) entre \(-0{,}7\) e \(1{,}2\),
  invertendo a média por bisseção e usando incremento de
  \(10^{-5}\) em \(u\), o erro absoluto das diferenças
  centrais de \(s'\) e \(s''\) ficou abaixo de
  \(3{,}7\times10^{-9}\).
- As contagens foram refeitas com potências inteiras nos
  32 tamanhos da bancada. A redistribuição com a mesma
  média foi calculada por bisseção. A razão dos pesos e
  a igualdade entre o ganho de entropia e a divergência
  tiveram desvio absoluto inferior a \(3{,}6\times10^{-15}\).
  A aproximação ao conjugado na fronteira também foi
  conferida em dois modelos de quatro estados com
  referências não uniformes.

## Verificação da edição

- Os 26 capítulos recompilaram das fontes em LaTeX e os
  98 testes automatizados passaram. A verificação dos PDFs
  resolveu 572 destinos, 536 links internos e 390 links
  entre documentos. A saída web foi reproduzida byte a byte.
- Foram inspecionadas as 11 páginas do capítulo 12 e as
  duas páginas com remissões ajustadas nos capítulos 15 e 24.
  A página foi conferida a 320, 360, 375 e 1440 px. A bancada
  foi testada com teclado, nos extremos do controle e
  com a tabela disponível sem JavaScript.
- Foram seguidas por clique quatro ligações de navegação
  entre os capítulos 11, 12 e 13 e 12 remissões científicas.

## Publicação e ponto de retomada

A solicitação de publicação imediata abrange a revisão do
capítulo 12 e o capítulo 11, que já integrava seu histórico
local. A próxima leitura integral começa na linha 1 do
[capítulo 13, Interações, fenômenos coletivos e o modelo de Ising](../../tex/sections/12-ising.tex#L1).
