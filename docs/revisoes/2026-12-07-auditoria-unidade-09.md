# Auditoria incremental do capítulo 9

**Data** 7 de dezembro de 2026

A leitura começou na linha 1 do [capítulo 9](../../tex/sections/08-microcanonico.tex),
na base `c5c2cc3` indicada pelo
[registro da unidade 8](2026-12-07-auditoria-unidade-08.md).
Foram examinadas as 718 linhas da versão de partida, o resumo,
o modelo da bancada, a interface e os testes. As passagens
relacionadas dos capítulos 2, 3, 4, 5, 7, 8 e 10 foram
consultadas para conferir hipóteses, notação e referências.

## Intervenções nas fontes

- **Medida de superfície.** A construção motiva o fator
  \(1/\|\nabla H\|\) pela espessura da faixa e usa o fluxo
  auxiliar para justificar a continuidade das integrais.
  Na elipse \(H=(q^2+4p^2)/2\) obtém-se uma lei uniforme
  em \(\theta\). O comprimento de arco por unidade de
  \(\theta\) varia ao longo dessa elipse. O argumento de
  estacionariedade toma o limite das medidas em faixa
  sob o fluxo hamiltoniano.
- **Contagem e resolução.** A aproximação do volume de faixa
  por \(\Delta g(E)\) agora tem um controle explícito pela
  variação de \(g\). A derivada de \(S_\Delta\) é calculada
  com largura fixa e com largura variável. O exemplo do gás
  ideal mostra por que \(\Delta/E\) sozinho é insuficiente
  quando aumenta o número de partículas.
- **Contato térmico e temperatura.** A equação
  \(\dot H_A=\{H_A,J\}\) localiza a interação que permite
  transferências. A lei da partilha é deduzida da medida
  produto pela mudança para energia individual e total.
  São explicitadas condições para passar da faixa a
  uma energia exata. A temperatura de superfície surge
  do coeficiente que se iguala na moda interior.
- **Partilha finita.** A bancada permite variar os dois
  números de partículas. O marcador de média e a faixa
  \(\bar x\pm\sigma\) acompanham a lei beta. A troca
  entre \((1,3)\) e \((3,1)\) inverte a ordem entre média
  e moda. A passagem de \((1,3)\) a \((8,24)\) mantém
  a média e reduz o desvio padrão. A tabela em LaTeX
  preserva esses casos na leitura estática.
- **Forças e trocas.** A primeira variação da entropia
  exibe os sinais do volume e da matéria. A derivação
  geométrica da força média inclui o termo adicional da
  entropia de superfície. No gás ideal com paredes
  refletoras, o cálculo pelos impulsos dá
  \(P_{\mathrm{mec}}V=2E/3\), igual ao resultado da
  entropia de volume a tamanho finito.

## Dependências

A [rede conceitual](../dependencias.json) conecta a construção
de superfície ao condicionamento por eventos nulos e a lei
da partilha à convergência dominada. Duas remissões do
capítulo 10 foram direcionadas para as fórmulas da partilha
e da medida obtida por limite de faixas. A comparação de
pesos com interação fraca segue para o capítulo do
reservatório.

A medida ponderada e o fluxo auxiliar foram conferidos em
[Rugh, equações 1 e 5–7](https://arxiv.org/abs/chao-dyn/9701026).
A contagem de estados e a normalização do gás clássico
foram confrontadas com as notas de
[David Tong](https://davidtong.org/teaching/statistical-physics/statmechhtml/S2).
As relações entre derivadas da entropia, força e contato
térmico foram confrontadas com
[Hilbert, Hänggi e Dunkel, § IV](https://arxiv.org/abs/1408.5382)
e [Frenkel e Warren](https://arxiv.org/abs/1403.4299).

## Verificação

A razão da coárea para a elipse foi conferida em 12.288
combinações de ângulo e energia. A quadratura recuperou
\(\langle q^2\rangle_E=E\) com a medida ponderada.
No teste da força média e do termo de superfície, a
quadratura em um par de osciladores com parâmetro comum
foi combinada com diferenças centrais em nove pares
\((E,X)\). O maior desvio foi \(1{,}31\times10^{-8}\).
Na pressão, a quadratura do impulso por unidade de tempo
para uma partícula teve erro absoluto \(1{,}23\times10^{-7}\)
em \(PV\), nas unidades adimensionais do teste.

- Os 26 capítulos recompilaram e os 96 testes automatizados
  passaram. Foram conferidos 549 destinos científicos,
  522 links internos e 372 links entre PDFs. A reprodução
  dos arquivos web foi conferida byte a byte.
- Passaram as 27 rotinas de navegador. A bancada foi
  verificada a 320, 360, 375 e 1440 px, com teclado e
  leitura da tabela sem JavaScript. Os testes do modelo
  cobriram as 3.072 combinações de tamanhos de gases e
  conferiram os momentos por quadratura em oito casos.
- Foram inspecionadas as 11 páginas do capítulo 9,
  inclusive a tabela estática, e as páginas 1 e 3 do
  capítulo 10, que receberam remissões mais precisas.
- Foram seguidas por clique 15 remissões científicas e quatro
  links de navegação entre os capítulos 8, 9 e 10.

## Ponto de retomada

A próxima leitura integral começa na linha 1 do
[capítulo 10, O ensemble canônico e a distribuição de Gibbs](../../tex/sections/09-canonico.tex#L1).
A publicação do lote foi reservada para o fechamento dessa unidade.
