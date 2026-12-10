# Auditoria incremental do capítulo 11

**Data** 10 de dezembro de 2026

A revisão começou na linha 1 do [capítulo 11](../../tex/sections/10-particao.tex#L1),
na base `ee5d183`, conforme o
[registro da unidade 10](2026-12-10-auditoria-unidade-10.md).
Foram examinadas as 832 linhas da versão de partida, o resumo,
o modelo de dois spins, a interface da bancada e os testes.

## Intervenções nas fontes

- **Normalização e energia livre.** A regra do quociente já
  fornecia as derivadas de \(\ln Z\). Derivar a densidade
  normalizada em separado mostra por que aparece o desvio
  \(-(H-U)\). A média do desvio é zero, o que permite
  centralizar também o observável e recuperar a covariância.
  A expressão para \(-d\ln Z/d\beta\) com \(H_\beta\) explicita
  a hipótese de Hamiltoniano fixo da fórmula de \(C_V\).
- **Cumulantes e covariâncias.** A prova pelo quociente
  mostra a passagem do momento bruto ao momento centrado.
  A prova pelo escore estende esse cálculo a outras leituras
  e à derivada da própria matriz de covariância, que dá o
  terceiro cumulante conjunto. O exemplo de dois níveis
  mostra que uma lei simétrica pode ter quarto cumulante
  diferente de zero.
- **Respostas e bancada.** A bancada mostrava a inclinação
  de \(m_1\). Agora o leitor alterna a leitura dos dois
  spins e vê a matriz de covariância inteira. Em \(K=b=0\),
  a inclinação em \(b\) é zero para o primeiro spin
  e um para o segundo.
  A tabela em LaTeX reúne os casos em \(b=0\) para leitura
  no PDF e na página sem JavaScript. No caso da armadilha
  harmônica móvel, a variação direta da força conjugada
  cancela a contribuição da covariância. O exemplo
  delimita a hipótese de acoplamento linear.
- **Curvatura, informação e atenção.** A expansão da
  divergência entre leis vizinhas recupera a mesma forma
  quadrática da Hessiana. Com chaves e valores fixos, a
  derivada da saída de atenção pela consulta é a covariância
  cruzada dos valores com as chaves escaladas. Quando os
  valores coincidem com as chaves escaladas, essa matriz
  se reduz à Hessiana da função log-partição.
- **Maxwell–Boltzmann e equipartição.** O cancelamento da
  integral configuracional na marginal dos momentos ficou
  explícito. Na demonstração por integração por partes,
  foi mantido o fluxo de fronteira até a identidade final.
  Para um termo quadrático em um intervalo finito, o fluxo
  reduz a energia média em relação a \(k_{\mathrm B}T/2\).
  A correção desaparece quando as paredes se afastam em
  relação à escala térmica.

## Dependências

A [rede conceitual](../dependencias.json) remete às fórmulas
de energia livre, covariância e suscetibilidade. A bancada
leva à tabela e à coluna da Hessiana que ela ilustra. As
novas remissões prospectivas apontam para o princípio
variacional de Gibbs, o modelo de Ising, a informação de
Fisher e a jacobiana da atenção. Duas referências no
capítulo 12 agora levam diretamente às identidades canônicas
de energia livre.

As derivadas da família exponencial foram confrontadas
com [Wainwright e Jordan, proposição 3.1](https://people.eecs.berkeley.edu/~jordan/sail/readings/wainwright-jordan-fnt.pdf).
Os casos clássicos foram comparados às
[notas de David Tong, §§ 2.2 e 2.3](https://davidtong.org/teaching/statistical-physics/statmechhtml/S2).
A leitura de atenção segue a definição de
[Vaswani et al., § 3.2.1](https://arxiv.org/pdf/1706.03762#page=4).
A relação estática com covariância ordinária adota
observáveis clássicos ou uma base comum de autoestados.
Para a resposta dependente do tempo e operadores
quânticos não comutantes, o capítulo remete a
[Kubo](https://doi.org/10.1143/JPSJ.12.570).

## Verificação

- A enumeração dos quatro estados foi comparada às formas
  fechadas nos 289 pares de parâmetros da bancada. Um cálculo
  independente, com ambos os campos livres, conferiu por
  diferenças centrais o gradiente, a Hessiana e as derivadas
  da covariância em 18 pontos. Foram usados
  \(\beta h_1\in\{-0{,}7,0{,}3\}\),
  \(b\in\{-1{,}7,0{,}3,0{,}9\}\) e
  \(K\in\{-1{,}1,0,0{,}8\}\), com incremento \(10^{-5}\).
  O maior desvio absoluto foi
  inferior a \(8{,}8\times10^{-11}\).
- Diferenças centrais também conferiram a jacobiana de
  atenção com chaves tridimensionais e valores bidimensionais.
  O resíduo da expansão local da divergência caiu por um
  fator próximo de oito a cada redução do deslocamento
  pela metade. Foram conferidos
  o cancelamento na armadilha móvel e o termo explícito
  para \(H_\beta\) em um exemplo discreto.
  A quadratura da média do potencial truncado conferiu a
  fórmula de fronteira em quatro casos, com desvio absoluto
  inferior a \(2{,}3\times10^{-15}\) nas unidades adotadas.
- Os 26 capítulos recompilaram e os 97 testes passaram.
  A verificação dos PDFs resolveu 565 destinos, 531 links
  internos e 384 links entre PDFs. A saída web foi
  reproduzida byte a byte.
- Passaram as 27 rotinas de navegador. Na bancada, o
  teclado alternou as leituras, e as duas inclinações
  exibidas foram comparadas às entradas da matriz. A
  tabela do capítulo continuou legível sem JavaScript.
- Foram inspecionadas as dez páginas do capítulo 11 e as
  páginas 3 e 5 do capítulo 12, que contêm as duas remissões
  ajustadas. A edição do capítulo 11 foi testada a 320,
  360, 375 e 1440 px. Foram seguidas por clique 13 remissões
  científicas e quatro links de navegação entre os capítulos
  10, 11 e 12 na edição local.

## Lote e ponto de retomada

Esta revisão abre o lote dos capítulos 11 a 15. A publicação
está prevista para o fechamento do capítulo 15. A próxima
leitura integral começa na linha 1 do
[capítulo 12, Entropia, energia livre e princípios variacionais](../../tex/sections/11-principios-variacionais.tex#L1).
