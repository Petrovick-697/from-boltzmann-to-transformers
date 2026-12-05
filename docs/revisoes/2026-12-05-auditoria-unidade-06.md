# Auditoria incremental do capítulo 6

Revisão de 5 de dezembro de 2026 sobre a edição e46f4f3. A metodologia
segue o arquivo SCIENTIFIC_REFINEMENT.md indicado pelo autor, com o
perfil de ensino superior e o padrão visual da edição. O
[registro da unidade 5](2026-12-03-auditoria-unidade-05.md) já apontava
o início deste capítulo como ponto de retomada.

## Reconhecimento da obra

O inventário cobriu as 26 unidades em LaTeX, seus arquivos de compilação,
o preâmbulo, a bibliografia, a navegação, o grafo e a infraestrutura de
bancadas. A versão inicial tinha 295 subseções, 60 ambientes formais de
demonstração, 28 bancadas, 522 destinos científicos e 256 relações no
grafo. As verificações iniciais passaram com 92 testes automatizados e
com os 41 estados da bancada original nas quatro larguras previstas.
Os capítulos 1 a 5 têm registros anteriores de leitura integral. Os
demais registros incluem revisões transversais e verificações de
produção, com os escopos descritos em cada um.

A sequência estrutural passa de probabilidade e contagem à geometria
variacional, desta às leis estatísticas de sistemas mecânicos e, depois,
à inferência, às redes de energia e à atenção. O capítulo 6 é o primeiro
ponto desse percurso em que uma restrição sobre o que foi observado
deixa um conjunto de leis e a escolha depende de um objetivo explícito.

## Leitura e intervenções

A leitura integral cobriu as linhas 1 a 586 da versão inicial do
[capítulo 6](../../tex/sections/05-variacional.tex), o resumo, o
modelo da bancada, sua interface e os testes. Foram conferidos os
domínios e as hipóteses de cada argumento, a prova de concavidade
estrita da entropia na fronteira e os trechos que retomam os
resultados nas outras unidades.

| Passagem na versão inicial | Revisão implementada |
| --- | --- |
| Linhas 1–108. Escolha do critério e interpretação das formas quadráticas. | O problema das leituras foi ligado à escolha do nível de descrição. A covariância dos indicadores foi obtida de seus momentos e retomada como Jacobiana da softmax. |
| Linhas 109–286. Corda, tangente, Hessiana e Jensen. | A passagem da corda à tangente foi reconstruída pela comparação de inclinações. O passo inverso explicita por que usar a mesma ponderação que define a média. A prova finita de Jensen foi conferida, incluindo os pesos nulos e a igualdade. |
| Linhas 288–430. Direções admissíveis, multiplicadores e existência. | O deslocamento na face do simplex esclarece a derivada unilateral. Repetir uma restrição mostra a indeterminação do multiplicador. A circunferência separa a condição necessária para restrições curvas da suficiência provada para o caso afim e convexo. |
| Linhas 431–519. Projeção no simplex e existência do ótimo de entropia. | A nova comparação resolve os dois problemas sobre o mesmo corte. A derivada de menos a entropia diverge com sinais opostos nas pontas para médias interiores. Em $u=1/4$, o peso do resultado 2 é zero pela menor distância e é $(7-\sqrt{37})/24$ pela máxima entropia. |
| Linhas 521–586. O dual e a certificação do ótimo. | A relação entre pesos consecutivos motiva a forma exponencial. Jensen certifica o ínfimo da lagrangiana sobre o simplex. Na média extrema existe uma lei ótima e o supremo dual é aproximado por multiplicadores que divergem. |

O texto anterior dizia que a entropia dispensava uma lei de referência.
O contraexemplo agora distingue a entropia dos três resultados registrados
da entropia dos quatro microestados. Fixar as massas dos grupos e usar
Jensen para repartir cada massa explica por que surgem os termos de
multiplicidade. A ligação com a degenerescência canônica foi incorporada
nos dois pontos da exposição.

A bancada mantém a média como único controle e marca as duas soluções
com formas distintas no mesmo triângulo. A demonstração do fator de
escala da representação equilátera justifica ler distâncias no desenho.
A tabela em LaTeX registra o peso decisivo nos extremos, no centro e no
caso $u=1/4$, inclusive na versão sem JavaScript e no PDF.

A exposição retoma concavidade e covariância dos fundamentos, antecipa
a aplicação de Jensen à soma logarítmica e à desordem congelada e cria
ligações recíprocas com a degenerescência canônica, o princípio de Jaynes
e a Jacobiana da atenção. A continuidade com a mecânica aponta
para a construção do espaço de fases. Os retoques nos capítulos 10, 12
e 25 concentram-se nesses pontos de retomada. A bibliografia de
[Boyd e Vandenberghe](https://web.stanford.edu/~boyd/cvxbook/) foi conferida
no texto dos autores para Jensen e dualidade.

## Verificação

- A solução fechada foi comparada com a bisseção na família exponencial
  para 399 médias interiores. Foram conferidos a igualdade das cotas,
  os casos extremos e o termo de multiplicidade.
- Os 26 capítulos foram recompilados e os 94 testes automatizados
  passaram. A conferência dos PDFs resolveu 529 destinos científicos,
  518 links internos e 351 links entre arquivos. A reprodução da
  edição web foi verificada byte a byte.
- Foram inspecionadas as dez páginas do capítulo 6 e as cinco páginas
  cuja paginação ou conteúdo mudou nos capítulos 10, 12 e 25.
  Na bancada, foram testados 41 estados em cada uma das larguras
  320, 360, 375 e 1440 px, além da leitura sem JavaScript.
  Dez cliques conferiram os destinos conceituais na edição local.
- As 27 rotinas de navegador passaram, incluindo a verificação de
  largura dos 26 capítulos a 320 px. O grafo foi validado com as
  novas relações e sem ciclos nas dependências lógicas.

## Ponto de retomada

A próxima leitura integral começa na linha 1 de
[Da mecânica microscópica à descrição estatística](../../tex/sections/06-mecanica.tex#L1).
Os capítulos 7 a 26 permanecem como unidades de leitura integral a
percorrer nesta sequência. O inventário global e as conferências
pontuais desta rodada registram dependências e funcionamento técnico.
