# Revisão científica independente do capítulo 24

Data: 4 de dezembro de 2026. Escopo: capítulo didático sobre memória associativa e atenção, no estado dos arquivos lido nesta sessão. Esta revisão ocorreu em contexto separado do contexto de autoria. Não foram criados outros agentes.

**Veredito:** não encontrei erro matemático nem objeção de severidade alta ou média nos pontos auditados. A identificação com Hopfield e os limites da transferência de suas garantias estão enunciados corretamente. Há duas sugestões opcionais de esclarecimento, de severidade baixa, descritas abaixo. Nenhuma alteração foi aplicada aos capítulos.

## Registro da leitura

Foram lidos integralmente:

- `tex/sections/23-memoria-atencao.tex`, linhas 1–443;
- `tex/memoria-atencao.tex`, linhas 1–30.

Foram lidas as passagens pertinentes dos pré-requisitos:

- `tex/sections/22-hopfield-continuo.tex`, linhas 1–280 e 442–538: energia normalizada, mapa, Jacobiana, descida, convergência/contração, duas memórias e limites de temperatura efetiva;
- `tex/sections/11-principios-variacionais.tex`, linhas 252–346 e 769–840: definição de KL, desigualdade de Gibbs e dualidade entropia/log-sum-exp.

Foi também consultada a nota `docs/revisoes/2026-12-04-capitulo-23.md`, em particular sua indicação da normalização da energia e da continuidade prevista para o capítulo seguinte. Não foi identificada contradição com esses registros. Isso não constitui auditoria do restante do projeto.

### Fontes primárias abertas nesta sessão

1. [Ramsauer et al., *Hopfield Networks is All You Need*, arXiv:2008.02217v3](https://arxiv.org/html/2008.02217v3), seção 2, equações (2), (3), (10), teoremas 1–2; apêndice A.4, equação (548). **Lido:** o mapa é a média softmax das próprias memórias. A passagem para valores projetados especifica uma transformação da saída; a expressão da fonte é `V = Y W_K W_V`. A frase “multiply the result of our update rule” identifica essa etapa. A seção 2 distingue convergência da energia e convergência dos estados. A energia da fonte difere da convenção do capítulo anterior pela constante `M²/2`.
2. [Vaswani et al., *Attention Is All You Need*, arXiv:1706.03762v7](https://arxiv.org/html/1706.03762), seção 3.2, equação (1), seção 3.2.2 e nota da seção 3.2.1. **Lido:** a saída é uma “weighted sum of the values”; consultas/chaves têm dimensão `d_k` e valores têm dimensão `d_v`. A equação (1) emprega a escala `1/√d_k`. A justificativa de variância da nota assume componentes independentes, com média zero e variância um.

Esses itens são extrações das fontes, com localizadores. As verificações algébricas a seguir são inferências desta revisão a partir das definições do capítulo. Não foi feita busca de novidade, nem se atribui originalidade de pesquisa ao texto.

## Conferência das afirmações matemáticas

| Ponto e localização no capítulo | Conferência e resultado |
|---|---|
| Definição e dimensões, `tex/sections/23-memoria-atencao.tex:23–76` | `Kq` tem dimensão `P`; `α(q)` é uma coluna de dimensão `P`; `Vᵀα(q)` tem dimensão `d_v`. A igualdade `d_k = d_v` não é usada antes da discussão de realimentação. A compatibilidade é uma escolha de modelo, e a relação com distância está corretamente restrita a chaves de mesma norma. |
| Variacional, linhas 91–150 | Substituir `ln α_i = βs_i − ln Z` em KL dá exatamente `β⁻¹ ln Z − [p·s + h(p)/β] = D(p∥α)/β`. Como `β>0`, `P` é finito e todos os escores são finitos, `α_i>0`; a identidade vale inclusive na fronteira do simplex. A não negatividade e a condição de igualdade de KL estabelecem o máximo global único. O argumento com multiplicador é apresentado depois, sem supor previamente que o máximo esteja no interior. |
| Referência não uniforme, linhas 155–180 | Substituir a referência `π` produz `α_i^π ∝ π_i e^{βs_i}` e máximo `β⁻¹ ln Σπ_i e^{βs_i}`. Para referência uniforme, `D(p∥π)=ln P−h(p)`, de modo que a diferença entre os objetivos é a constante declarada `−ln P/β`. A convenção concorda com a energia normalizada do capítulo 23. |
| Identidade exata, linhas 185–205 | Com `q=x` e `v_i=k_i=ξ^i`, a fórmula é literalmente o mapa `T_β` do capítulo anterior, com o mesmo `β`. As referências à descida e à contração preservam suas hipóteses. A distinção entre um passo e recuperação de uma memória específica aparece no próprio ponto em que a equivalência é anunciada. |
| Leitura afim, linhas 207–221 | `Σα_i(Lk_i+c)=LΣα_i k_i+c` porque os pesos somam um. Isso demonstra a identidade da leitura afim, sem demonstrar identidade das dinâmicas quando a saída é realimentada. O texto assinala essa diferença explicitamente. A atribuição a Ramsauer é compatível com a projeção da saída especificada em sua seção 2/A.4. |
| Projeções e energia, linhas 226–264 | As dimensões de `B`, `C_K`, `C_V` e do escore `rᵀBᵀC_Ky_i` são consistentes. Definindo `w_i=Bᵀk_i∈Rⁿ`, temos `⟨Br,k_i⟩=⟨r,w_i⟩` e `∇_rΦ=Σα_i(Br)w_i`. Portanto `d_v=n` e `v_i=w_i` são de fato suficientes para obter o mapa de Hopfield em `Rⁿ`, com energia `‖r‖²/2−Φ(r)`. Não é necessária invertibilidade de `B`. |
| Jacobiana cruzada, linhas 269–292 | A diferenciação fornece `DA_β = β[Σα_i v_i k_iᵀ−v̄k̄ᵀ]`, equivalente à fórmula centrada do texto, com dimensão `d_v×d_k`. Se `v_i=k_i`, a matriz é a covariância das chaves multiplicada por `β`, simétrica semidefinida positiva. Valores independentes das chaves não asseguram essa simetria. |
| Obstrução a potencial, linhas 294–313 | Para `k_±=±(1,0)` e `v_±=±(0,1)`, a saída é `(0,tanh(βq₁))`. A derivada na posição `(2,1)` é estritamente positiva em qualquer ponto finito e a posição `(1,2)` é zero. Portanto não pode ser uma Hessiana euclidiana, e essa atenção não é gradiente de um potencial escalar. A conclusão não foi ampliada indevidamente à inexistência de toda função de Lyapunov. |
| Ciclo de período dois, linhas 318–335 | Para `β>1`, `f(s)=tanh(βs)−s` tem `f′(0)>0` e `f(1)<0`; há `s_*∈(0,1)` com `tanh(βs_*)=s_*`. Com valores trocados, a saída é `−tanh(βq)`, e `±s_*` formam um ciclo de período exatamente dois. A energia das chaves é par, logo coincide nos dois estados. O ciclo refuta descida estrita em toda atualização não estacionária, sem refutar funções de Lyapunov não estritas. |
| Aumento de energia, linhas 337–350 | Com valores constantes iguais a `2`, a consulta `0` vai a `2`. A energia das chaves é a fórmula normalizada do capítulo 23: `E_K(0)=0` e `E_K(2)=2−(ln cosh 4)/2>0`, pois `cosh 4<e⁴`. O exemplo satisfaz as dimensões do caso unidimensional; não há hipótese no modelo que obrigue os valores a permanecer no fecho convexo das chaves. Refuta corretamente a transferência universal da monotonicidade dessa energia. |
| Invariâncias e limites, linhas 355–385 | Adicionar constante aos escores cancela no quociente. Reescalar `k_i` por `c>0` e `β` por `1/c` mantém os logits. Com consulta, chaves e valores fixos, `β↓0` fornece a distribuição uniforme no modelo sem referência explícita. Para `β→∞`, fatorar a maior exponencial deixa peso `1/\|M(q)\|` nos maximais e zero nos demais. Com referência `π`, o limite sobre os maximais é proporcional a `π_i`, como declarado. Não há troca indevida com um limite de tempo. |
| Exemplo e bancada proposta, linhas 390–443 | A fórmula geral para duas chaves reduz-se a `α_+=(1+tanh(βκq))/2`, `A=b+a tanh(βκq)` e à energia normalizada declarada. Para `κ>0` e `β>0`, a identidade de mapas com Hopfield exige de fato `a=κ` e `b=0`. O aviso de que a iteração não representa a passagem entre camadas de um Transformer é adequado. O funcionamento da bancada não foi verificado nesta revisão. |

### Arredondamentos efetivamente recalculados

Foi feita uma avaliação pontual em JavaScript/V8 da própria definição por exponenciais para `β=2`, `κ=1`, `q₀=1/4`, sem usar código do laboratório:

- `α_+(q₀)=0,731058578630005`, que arredonda para `0,7311`;
- a leitura com `(a,b)=(1,0)` é `0,4621171572600098`, que arredonda para `0,4621`;
- trocar os valores dá o oposto, que arredonda para `−0,4621`.

A comparação dos arredondamentos passou; um controle com o sinal trocado foi rejeitado. Trata-se de conferência aritmética em precisão usual, cuja representação matemática é compartilhada com a definição, e não de certificação numérica por dois métodos independentes. As conclusões sobre ciclos, energia e limites repousam nos argumentos exatos registrados acima.

## Públicos e objeções

Os públicos abaixo entram porque o capítulo toma emprestados seus conceitos, resultados ou práticas: memórias associativas; otimização convexa/teoria da informação; sistemas dinâmicos; engenharia de atenção/Transformers; mecânica estatística; e estudantes que leem este capítulo isoladamente. A coluna de novidade verifica atribuição e apresentação como exposição didática, sem formular reivindicação de originalidade.

| Público | Objeção de correção | Objeção de novidade/atribuição | Onde a resposta está | Severidade remanescente | Correção sugerida |
|---|---|---|---|---|---|
| Memórias associativas e otimização não convexa | “A atenção geral com valores diferentes ainda descende a energia de Hopfield e recupera uma memória em um passo?” | “A identidade da atualização com atenção já é resultado de Ramsauer; é tratada como tal?” | Abertura, linhas 14–18; identidade e hipóteses, 185–221; contraexemplos, 318–350; citação de Ramsauer, 217. O resumo também delimita as garantias. | Nenhuma objeção pendente. | Nenhuma. |
| Otimização convexa e teoria da informação | “A softmax foi apenas postulada? A prova exclui máximos na fronteira e permanece válida com uma referência não uniforme?” | “A caracterização é uma aplicação da dualidade entropia/log-sum-exp já estabelecida, ou é apresentada como descoberta deste capítulo?” | Objetivo, proposição e prova, linhas 91–150; referência, 155–180; ligação ao capítulo de princípios variacionais, 125–140. | Baixa, apenas quanto à leitura dos limites após introduzir `π`. | Opcional: em 365–376, explicitar que o limite uniforme corresponde à referência uniforme; para `α^π`, o limite em `β↓0` é `π`. |
| Sistemas dinâmicos e análise numérica | “Não ser gradiente exclui Lyapunov? O ciclo é exato? A energia que aumenta é a mesma usada na comparação?” | “Os contraexemplos estão sendo usados como ilustrações elementares ou como resultados novos de dinâmica?” | Jacobiana e ressalva, linhas 294–313; ciclo e aumento da energia de referência, 318–350; linguagem de exemplo, 294 e 318. | Nenhuma objeção pendente. | Nenhuma. |
| Praticantes de atenção e Transformers, incluindo o método corrente | “Projeções aprendidas independentes preservam a energia? A matriz de valores pode ter outra dimensão? Por que a escala é `1/√d_k`?” | “A leitura descrita corresponde à atenção habitual de Vaswani, e distingue a formulação projetada de Ramsauer?” | Dimensões, linhas 65–76; leitura projetada, 207–221; matrizes e condição suficiente, 226–264; escala, 378–385. As duas fontes são citadas nos pontos pertinentes. | Baixa, de explicitação operacional da amarração. | Opcional: acrescentar `C_V=BᵀC_K` como escolha suficiente entre as matrizes. Não apresentá-la como necessária para uma lista finita de registros. |
| Mecânica estatística | “Gibbs e temperatura aqui são grandezas físicas? O zero da energia mudou entre capítulos e invalida a comparação?” | “A aplicação usa a estrutura variacional conhecida de Gibbs, sem reivindicar um princípio físico novo?” | Energias efetivas dos índices, linhas 48–52; normalização e referência, 172–180; temperatura efetiva, 378–385; remissão explícita à desigualdade de Gibbs, 125–140. A energia dos exemplos coincide com a convenção do capítulo 23. | Nenhuma objeção pendente. | Nenhuma. |
| Estudantes e leitor geral do curso | “O título significa equivalência de qualquer memória associativa com qualquer atenção? Uma média diferenciável já garante recuperação verdadeira ou que os pesos sejam posteriores?” | “O texto separa sua derivação didática da autoria dos resultados usados?” | Primeiros parágrafos, linhas 4–18; interpretação probabilística, 78–86; um passo versus recuperação, 195–205; aprendizado, 238–243; referências nas seções correspondentes. | Nenhuma objeção pendente. | Nenhuma. |

As objeções de correção foram formuladas no caso geral que cada público normalmente exige; os exemplos não foram usados para reivindicar comportamento genérico além da refutação de garantias universais. As duas sugestões não corrigem fórmulas falsas: explicitam fronteiras que já decorrem das definições.

## Duas sugestões opcionais, com alcance preciso

1. **Amarração matricial — baixa.** Em `tex/sections/23-memoria-atencao.tex:256–261`, a condição em termos dos vetores `v_i=Bᵀk_i` é suficiente e está correta. Para quem implementará as projeções, pode-se dizer: “Uma escolha suficiente entre as matrizes é `C_V=BᵀC_K`.” Para os registros já fixados, basta `(C_V−BᵀC_K)y_i=0` para cada `i`; a igualdade das matrizes só seria forçada por essa condição se os registros gerassem o espaço de entrada. A observação evita transformar uma amarração suficiente em requisito universal.
2. **Limite de alta temperatura com referência — baixa.** Em `tex/sections/23-memoria-atencao.tex:365–376`, o limite uniforme está correto para a atenção `A_β(q;K,V)` definida em 62–74. Como o capítulo também introduziu `α^π`, uma frase adicional pode evitar generalização indevida: “Com a referência `π`, o limite em `β↓0` é a média `Σ_iπ_i v_i`.” O tratamento já dado aos empates em `β→∞` está correto.

Não se recomenda ampliar o capítulo com hipóteses novas, provas de convergência para atenção geral ou alegações de novidade para responder a essas observações.

## Auditoria final do resumo

O resumo de `tex/memoria-atencao.tex:12–24` foi relido ao final, isoladamente. Ele delimita a identificação de Hopfield ao caso em que chaves e valores coincidem; anuncia a passagem à covariância cruzada; e menciona tanto o ciclo de período dois quanto o aumento da energia das chaves. Assim, não oculta no corpo a restrição que invalidaria uma transferência geral de descida e convergência. Não há afirmação de recuperação universal ou de novidade de pesquisa. Nenhuma alteração do resumo é necessária no escopo auditado.

## O que foi verificado e o que ficou fora

**Efetivamente verificado:** leitura dos arquivos/ranges registrados; confronto das fórmulas de atenção e projeções com as seções primárias indicadas; conferência algébrica de sinais, normalizações, dimensões, identidades de KL, amarração suficiente, Jacobiana, contraexemplos e limites a consulta fixa; recalculação pontual dos três arredondamentos não constantes da tabela; revisão das implicações por público; releitura final do resumo.

**Limitações:** não foram compilados os arquivos LaTeX, renderizados os PDFs, testados os links externos dos PDFs, executados testes do projeto nem inspecionado o funcionamento do laboratório web. Não foi feita auditoria completa da bibliografia, das provas de capacidade do capítulo anterior, de arquiteturas multi-head/residuais ou da literatura de originalidade. A conferência numérica não usou precisão arbitrária nem dois algoritmos disjuntos; ela apenas verifica os arredondamentos impressos. A integração e a compilação permanecem a cargo do agente principal, como combinado.

**Alteração realizada por esta revisão:** somente a criação deste relatório. As sugestões ficaram registradas para decisão do agente principal; os capítulos e demais arquivos não foram editados por esta revisão.

## Conferência das alterações — 4 de dezembro de 2026

Foi feita uma releitura restrita aos trechos alterados indicados pelo agente principal e ao resumo. Os localizadores desta nota usam a numeração atual dos arquivos; os localizadores anteriores documentam a versão da primeira leitura.

| Trecho relido | Resultado da conferência |
|---|---|
| `tex/sections/23-memoria-atencao.tex:62–80` | As quebras da definição como esperança e das expressões matriciais preservam as igualdades e as dimensões. |
| Linhas 132–145 | O déficit entrópico sem parênteses tem os dois sinais negativos corretos: `β⁻¹ ln Z−Σ_i p_i s_i−β⁻¹h(p)=β⁻¹D(p∥α)`. Não houve inversão do sinal da entropia ou da divergência. |
| Linhas 212–247 | Apresentar primeiro `T_β(q)` e depois sua leitura afim preserva a identidade. A quebra da definição das projeções também preserva `q=Br`, `k_i=C_Ky_i` e `v_i=C_Vy_i`. |
| Linhas 266–276 | A nova frase `C_V=BᵀC_K` dá uma condição suficiente correta: sob `d_v=n`, ambas as matrizes têm dimensão `n×m` e `C_Vy_i=Bᵀk_i` para todo registro. A palavra “suficiente” evita uma afirmação indevida de necessidade. A primeira sugestão opcional foi atendida. |
| Linhas 377–390 | A nova frase sobre a referência `π` está correta: com vetores e `π` fixos, `α_i^π→π_i` quando `β↓0`, logo a resposta tende a `Σ_iπ_i v_i`. A passagem seguinte ao limite `β→∞` continua correta. A segunda sugestão opcional foi atendida. |
| `tex/memoria-atencao.tex:12–24` | O resumo preserva a delimitação da identidade de Hopfield e os avisos sobre ciclo e aumento da energia de referência. Não introduz afirmação mais forte que a do corpo do capítulo. |

A primeira passagem conferiu o significado, os antecedentes, as hipóteses e os sinais das expressões. Uma segunda passagem curta conferiu a clareza das frases novas: a amarração matricial está diretamente ligada à condição `d_v=n`, e “o limite” na frase com `π` retoma a resposta mencionada na sentença anterior. Ambas são claras no contexto; não proponho nova alteração de redação.

Não encontrei erro introduzido pelas alterações conferidas nem objeção remanescente nas duas sugestões opcionais. Esta etapa não incluiu renderização, compilação, testes do projeto ou nova execução numérica. Somente esta nota foi acrescentada ao relatório; nenhum capítulo foi editado por esta revisão.
