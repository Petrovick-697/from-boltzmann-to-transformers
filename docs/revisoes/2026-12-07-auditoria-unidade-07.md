# Auditoria incremental do capítulo 7

Revisão de 7 de dezembro de 2026 sobre a edição 7408fe8, seguindo o
protocolo SCIENTIFIC_REFINEMENT.md. O
[registro da unidade 6](2026-12-05-auditoria-unidade-06.md) apontava a linha
1 deste capítulo. Na abertura da rodada, o manifesto da edição com 26
capítulos estava íntegro. Passaram os 94 testes automatizados e os testes
da bancada anterior nas quatro larguras previstas.

## Escopo e intervenções

Foram lidas as linhas 1 a 595 da versão inicial de
[Da mecânica microscópica à descrição estatística](../../tex/sections/06-mecanica.tex),
o resumo, o modelo da bancada, a interface e seus testes. A inspeção
das passagens que dependem desses resultados abrangeu o capítulo anterior,
Liouville, o ensemble microcanônico e a comparação com dinâmicas
estocásticas. Os retoques nos capítulos 8 e 9 ficaram nos trechos
que remetem ao argumento do capítulo 7.

| Passagem original | Revisão implementada |
| --- | --- |
| Linhas 1–151. Estado, momentos e espaço de fases. | A orientação do momento angular do pêndulo foi explicitada. A transformação covetorial do momento agora explica a compensação dos dois determinantes e a escolha de um volume comum às cartas canônicas. |
| Linhas 152–265. Ação e transformação de Legendre. | A integração por partes mostra onde os extremos fixos entram na prova. A construção de $p\cdot v-L$ parte do termo que precisa cancelar. Para a lagrangiana mecânica da seção, a Hessiana em $v$ também certifica o máximo global do problema em velocidades. |
| Linhas 266–365. Fluxo e energia. | A família de domínios $D_t$ explicita quando os mapas são inversos. Um hamiltoniano com $\dot q=q^2$ mostra como uma solução pode escapar em tempo finito ao longo de um nível de energia. |
| Linhas 366–450. Densidade e observáveis. | A mudança de escala entre $(q,p)$ e $(Q,P)$ aparece no elemento de volume. A integral polar calcula a massa $1-e^{-2}$ do contorno desenhado. A lei de energia exata foi ligada à construção microcanônica por faixas. |
| Linhas 451–595. Transporte. | A condição $\mu_0(D_t)=1$ e a preimagem restrita ao domínio do fluxo fundamentam a lei transportada. A dilatação no plano mostra o papel do jacobiano. Uma projeção da gaussiana padronizada dá a probabilidade de posição positiva em toda fase. |

O texto já comparava a probabilidade de posição positiva em três
instantes. Agora deriva a região inicial correspondente e explica como
a mesma probabilidade pode ser calculada nas duas coordenadas. Em
$T/4$, o evento final $Q>0$ vem do semiplano inicial $P_0>0$.
A probabilidade passa de cerca de $97{,}7\%$ no início para
$2{,}3\%$ em meio período. Essa variação é compatível com a
conservação da lei de energias. A bancada usa o mesmo controle
de tempo para as duas vistas. A tabela LaTeX mantém os três
casos exatos no PDF e com JavaScript desativado.

As referências retomam a convexidade variacional e a transferência
de observáveis, antecipam a conservação do volume por Liouville e
ligam o transporte determinístico à comparação com transições
estocásticas. A introdução de probabilidade no capítulo 8 aponta de
volta à equação da medida imagem e à preimagem do semiplano. Os
trechos citados foram conferidos nas fontes de Feynman, Tong e
Teschl. O endereço de Teschl passou a apontar para o PDF oficial.
[Feynman](https://www.feynmanlectures.caltech.edu/I_21.html) ·
[Tong](https://davidtong.org/teaching/classical-dynamics/dynhtml/S4) ·
[Teschl](https://www.mat.univie.ac.at/~gerald/ftp/book-ode/ode.pdf)

## Verificação

A probabilidade exibida em 25 fases foi comparada com a função erro
e com a integração direta da densidade transportada nas duas dimensões.
O maior desvio dessa quadratura foi aproximadamente $9{,}46\times10^{-9}$.
O jacobiano da mudança de carta também foi verificado por diferenças
centrais em três estados de uma transformação com inversão de orientação.

- Os 26 capítulos recompilaram e os 95 testes automatizados passaram.
  A verificação resolveu 536 destinos científicos, 519 links internos
  e 359 links entre PDFs. A página e seus recursos foram reproduzidos
  byte a byte.
- As 27 rotinas de navegador passaram. Após os ajustes finais de
  composição, foram repetidas as dos capítulos 7 a 9 e a verificação
  da edição a 320 px. A bancada foi testada nos 25 estados em quatro
  larguras, com teclado e com leitura da tabela sem JavaScript.
  Nove referências foram verificadas por clique.
- Foram inspecionadas as nove páginas do capítulo 7 e a página 2 de
  cada capítulo vizinho que recebeu uma remissão.

## Ponto de retomada

A próxima leitura integral começa na linha 1 de
[O teorema de Liouville e o problema do equilíbrio](../../tex/sections/07-liouville.tex#L1).
Os capítulos 8 a 26 seguem como unidades de leitura integral desta
sequência. A passagem sobre probabilidade transportada no capítulo 8
já recebeu a ligação pontual desta rodada.
