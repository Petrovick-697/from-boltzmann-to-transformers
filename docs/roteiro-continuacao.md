# Continuação da produção científica — From Boltzmann to Transformers

## 1. Diretrizes gerais

Dê continuidade à produção da monografia *From Boltzmann to Transformers: Statistical Mechanics, Information Theory and the Mathematical Foundations of Attention*, integrada ao projeto Vxplain.

Ative e utilize conjuntamente as skills instaladas:

- `scientific-pedagogy`, no perfil de ensino superior e pesquisa;
- `editorial-slide-design`, no perfil de documento científico e publicação interativa.

Consulte também o protocolo permanente de revisão e lapidação científica estabelecido anteriormente.

O roteiro a seguir constitui a continuação dos capítulos 1 a 14, dedicados aos fundamentos matemáticos, probabilísticos e à mecânica estatística.

Antes de iniciar a produção, inspecione tudo aquilo que já foi desenvolvido no repositório. Identifique quais resultados matemáticos já foram demonstrados, quais conceitos foram introduzidos e quais ferramentas estão efetivamente disponíveis.

Não reescreva desnecessariamente os capítulos anteriores. Entretanto, caso identifique lacunas que comprometam o desenvolvimento posterior, retorne aos capítulos pertinentes e implemente as correções necessárias.

## 2. Requisitos editoriais e pedagógicos

O conteúdo deve ser integralmente produzido em LaTeX, preservando o padrão editorial, as macros, a tipografia, os ambientes matemáticos e a infraestrutura já estabelecidos.

O LaTeX deve permanecer como fonte científica canônica tanto para a versão PDF quanto para a publicação no Vxplain.

A principal inspiração pedagógica são as *Feynman Lectures on Physics*, complementadas pelas abordagens de Courant, Pólya, Tolman e outros autores que articulam rigor matemático, intuição física e motivação conceitual.

Não reproduza literalmente o estilo verbal desses autores. Desenvolva uma voz autoral própria.

O texto deve possuir naturalidade, continuidade argumentativa e profundidade intelectual. Não deve parecer uma coleção robotizada de definições, teoremas, exemplos e conclusões.

Observe rigorosamente os seguintes princípios:

- Apresente o problema antes de introduzir a ferramenta matemática que permite resolvê-lo.
- Motive as definições e explique por que assumem determinada forma.
- Reconstrua a estratégia das demonstrações, não apenas suas manipulações formais.
- Não omita passagens matemáticas essenciais.
- Investigue demonstrações alternativas quando forem mais esclarecedoras.
- Utilize interpretações geométricas, probabilísticas e físicas sempre que forem matematicamente justificadas.
- Explore casos particulares, casos-limite e contraexemplos.
- Distinga teoremas, postulados, aproximações, analogias, hipóteses e resultados empíricos.
- Não confunda uma reconstrução matemática contemporânea com uma genealogia histórica documentada.
- Não apresente escolhas arquiteturais como consequências matematicamente inevitáveis quando não o forem.

O público é constituído por pesquisadores e pós-doutorandos. Não existe necessidade de evitar matemática sofisticada. Entretanto, sofisticação matemática não justifica obscuridade expositiva.

## 3. Referências cruzadas obrigatórias

Todo resultado utilizado que tenha sido desenvolvido anteriormente deverá possuir uma referência cruzada explícita e clicável para sua definição, proposição, teorema, demonstração ou equação correspondente.

Utilize os mecanismos nativos de LaTeX, como `\label`, `\ref`, `\eqref`, `\cref` e `\hyperref`, conforme a infraestrutura existente.

Não escreva manualmente números de capítulos, teoremas ou equações.

Preserve identificadores semânticos, únicos e estáveis.

Garanta a correspondência entre as referências internas do PDF e as âncoras navegáveis do Vxplain.

Sempre que um conceito anterior for retomado, avalie se uma breve recuperação de sua interpretação matemática ou física contribuirá para a continuidade da leitura.

Não repita demonstrações integralmente quando uma referência precisa for suficiente.

---

# Parte III — Informação, inferência e aprendizagem

## Motivação geral

Nas partes anteriores, investigamos como determinar as propriedades estatísticas de um sistema a partir de sua energia, de suas interações e de suas restrições macroscópicas.

Agora investigaremos um problema parcialmente inverso: dadas observações de um sistema, como podemos determinar os parâmetros de um modelo matemático capaz de representá-las?

Essa questão motiva a passagem da mecânica estatística à inferência e à aprendizagem.

## Capítulo 15 — A teoria matemática da informação

15.1. Informação, incerteza e observação.

15.2. A medida de informação associada a um evento.

15.3. Motivação e caracterização axiomática da entropia de Shannon.

15.4. Entropia conjunta e condicional.

15.5. Regra da cadeia para a entropia.

15.6. Informação mútua.

15.7. Entropia cruzada.

15.8. Divergência de Kullback–Leibler e suas propriedades.

15.9. Desigualdade de processamento de dados.

15.10. Entropia diferencial e suas particularidades.

15.11. Informação de Fisher.

15.12. Introdução à geometria da informação.

### Resultados fundamentais

Demonstrar:

- As propriedades características da entropia de Shannon.
- A regra da cadeia.
- A não negatividade da informação mútua e da divergência KL.
- A desigualdade de processamento de dados.
- A relação entre entropia, entropia cruzada e divergência relativa.

Desenvolver particularmente a interpretação geométrica e estatística da identidade entre entropia cruzada, entropia e divergência KL.

Investigar a relação entre as entropias de Shannon, Gibbs e Boltzmann, distinguindo identidade formal, interpretação física e unidades.

Retomar, por referências cruzadas, os resultados já demonstrados nos capítulos anteriores.

Não apresente a divergência KL como uma métrica.

Explicite as condições de regularidade necessárias para as identidades envolvendo informação de Fisher.

## Capítulo 16 — O problema matemático da aprendizagem

16.1. O problema inverso da determinação de distribuições.

16.2. Modelos estatísticos paramétricos.

16.3. A construção da função de verossimilhança.

16.4. Estimação por máxima verossimilhança.

16.5. Inferência bayesiana e estimação MAP.

16.6. Famílias exponenciais e estatísticas suficientes.

16.7. Funções de perda e risco esperado.

16.8. Minimização do risco empírico.

16.9. Generalização e sobreajuste.

16.10. Regularização.

16.11. Aprendizagem como problema de otimização.

16.12. Identificabilidade e limitações dos modelos estatísticos.

### Resultados fundamentais

Demonstrar em que condições:

- Maximizar a verossimilhança equivale a minimizar a log-verossimilhança negativa.
- A minimização da entropia cruzada populacional equivale à minimização da divergência KL, quando a distribuição-alvo permanece fixa e as expressões estão bem definidas.
- A estimação MAP pode ser interpretada como um problema de otimização regularizado.
- As derivadas do potencial log-partição das famílias exponenciais produzem momentos e covariâncias.

Investigar por que a minimização do erro sobre os dados de treinamento não garante necessariamente a capacidade de generalização.

## Capítulo 17 — Redes neurais como objetos matemáticos

17.1. O problema da representação e aproximação de funções.

17.2. A construção do neurônio artificial.

17.3. O perceptron e a separabilidade linear.

17.4. O problema do XOR.

17.5. A necessidade da não linearidade.

17.6. Funções de ativação.

17.7. Composição de transformações e redes multicamadas.

17.8. Teoremas de aproximação universal.

17.9. Limitações dos teoremas de aproximação universal.

17.10. Grafos computacionais.

17.11. Diferenciação automática direta e reversa.

17.12. Derivação completa do algoritmo de backpropagation.

17.13. Descida do gradiente.

17.14. Descida estocástica do gradiente.

17.15. Instabilidade dos gradientes em redes profundas.

17.16. Inicialização e condicionamento.

### Resultados fundamentais

Demonstrar por que a composição de transformações afins, sem funções de ativação não lineares, continua sendo uma transformação afim.

Reconstruir o problema do XOR geometricamente.

Apresentar pelo menos uma formulação precisa de um teorema de aproximação universal, explicitando suas hipóteses e distinguindo capacidade de representação de capacidade de aprendizagem.

Reconstruir o backpropagation diretamente da regra da cadeia, começando por composições simples e avançando até redes multicamadas.

Explicitar a diferença entre diferenciação simbólica, diferenciação numérica e diferenciação automática.

### Experimentos interativos da Parte III

- Entropia e informação em distribuições discretas.
- Visualização da divergência KL.
- Superfícies de verossimilhança.
- Ajuste de modelos estatísticos.
- Separabilidade linear e XOR.
- Aproximação de funções por redes neurais.
- Visualização da propagação direta e reversa em grafos computacionais.
- Trajetórias de diferentes métodos de otimização.

---

# Parte IV — Mecânica estatística da memória e da aprendizagem

## Motivação geral

Nos capítulos sobre o modelo de Ising, investigamos como interações microscópicas podem produzir propriedades coletivas.

Agora investigaremos se é possível escolher deliberadamente essas interações para que o sistema adquira uma propriedade computacional: a capacidade de armazenar e recuperar informação.

A conexão com a mecânica estatística deve surgir pela estrutura matemática dos modelos, e não por uma analogia superficial.

## Capítulo 18 — Das interações de Ising às redes de Hopfield

18.1. O problema da memória endereçável por conteúdo.

18.2. Armazenamento e recuperação de padrões.

18.3. Estados binários e configurações neuronais.

18.4. Redes de neurônios interagentes.

18.5. Matrizes de interação sináptica.

18.6. Correspondência formal com Hamiltonianos de Ising.

18.7. Campo local e atualização neuronal.

18.8. Construção da função de energia de Hopfield.

18.9. Regra hebbiana de armazenamento.

18.10. Interpretação geométrica dos pesos hebbianos.

18.11. Dinâmica determinística assíncrona.

18.12. Atualização síncrona e possibilidade de ciclos.

18.13. Funções de Lyapunov.

18.14. Demonstração da monotonicidade da energia.

18.15. Convergência para estados estacionários.

18.16. Recuperação de padrões corrompidos.

### Resultados fundamentais

Reconstruir a rede de Hopfield a partir do Hamiltoniano de Ising generalizado.

Motivar a regra hebbiana como uma escolha das interações que favorece determinadas configurações.

Demonstrar explicitamente a variação da energia produzida pela atualização de um único neurônio.

Investigar as hipóteses necessárias à monotonicidade e à convergência, particularmente a simetria da matriz de interação, a ausência de autointerações, a política de atualização e o tratamento de campos locais nulos.

Não confundir convergência para um estado estacionário com recuperação garantida da memória desejada.

Utilizar como referência primária o artigo original de Hopfield, publicado em 1982.

## Capítulo 19 — A mecânica estatística das redes de Hopfield

19.1. Parâmetros de ordem e sobreposição entre padrões.

19.2. Interferência entre memórias armazenadas.

19.3. Análise do sinal e do ruído.

19.4. Bacias de atração.

19.5. Estados espúrios e mínimos locais.

19.6. Capacidade de armazenamento.

19.7. Padrões aleatórios e hipóteses de independência.

19.8. Limite termodinâmico da rede de Hopfield.

19.9. Introdução de temperatura e dinâmica estocástica.

19.10. Distribuição de Gibbs sobre estados neuronais.

19.11. Equações de campo médio.

19.12. Fases de recuperação, paramagnética e de vidro de spin.

19.13. Frustração e desordem congelada.

19.14. Limitações da memória associativa quadrática.

### Resultados fundamentais

Derivar a decomposição do campo local em contribuição associada ao padrão desejado e termos de interferência provenientes das demais memórias.

Investigar quantitativamente como a capacidade de recuperação depende do número de padrões armazenados e da dimensão da rede.

Distinguir os diferentes critérios de capacidade de armazenamento.

Não apresentar o valor aproximado de 0,138 como uma capacidade universal das redes de Hopfield. Explicitar o modelo, o regime assintótico e o critério de recuperação aos quais esse resultado se refere.

Estudar os trabalhos de Amit, Gutfreund e Sompolinsky sobre mecânica estatística de redes neuronais.

## Capítulo 20 — Máquinas de Boltzmann

20.1. Limitações da dinâmica determinística.

20.2. Neurônios estocásticos.

20.3. Distribuição de Gibbs sobre configurações neuronais.

20.4. Unidades visíveis e unidades ocultas.

20.5. Modelos probabilísticos baseados em energia.

20.6. Distribuições marginais sobre estados observáveis.

20.7. Função de partição e verossimilhança.

20.8. Derivação completa da regra de aprendizagem.

20.9. Fase positiva e fase negativa.

20.10. Aprendizagem de correlações.

20.11. Amostragem de Gibbs.

20.12. Recozimento simulado.

20.13. Estimação dos gradientes.

20.14. Limitações computacionais das máquinas de Boltzmann.

### Resultados fundamentais

Derivar a regra de aprendizagem a partir da diferenciação da log-verossimilhança de um modelo probabilístico baseado em energia.

Explicitar a origem matemática das fases positiva e negativa.

Distinguir as expressões aplicáveis a estados completamente observados daquelas que exigem marginalização de variáveis ocultas.

Retomar os resultados sobre função de partição, distribuições de Gibbs, covariâncias e cadeias de Markov já demonstrados na Parte II.

Utilizar como referência primária o artigo de Ackley, Hinton e Sejnowski, de 1985.

## Capítulo 21 — Máquinas de Boltzmann restritas

21.1. Restrições topológicas nas interações.

21.2. Grafos bipartidos.

21.3. Independência condicional.

21.4. Fatorização das distribuições condicionais.

21.5. Marginalização analítica das unidades ocultas.

21.6. Energia livre efetiva.

21.7. Derivação das probabilidades condicionais.

21.8. Aprendizagem por divergência contrastiva.

21.9. Representações latentes.

21.10. Modelos generativos baseados em energia.

21.11. Limitações computacionais e estatísticas.

### Resultados fundamentais

Demonstrar por que a topologia bipartida permite a fatorização das distribuições condicionais.

Derivar analiticamente a energia livre efetiva obtida pela marginalização das unidades ocultas.

Explicitar por que a divergência contrastiva, em sua implementação usual com número finito de passos, constitui uma aproximação ao procedimento de aprendizagem por máxima verossimilhança.

### Experimentos interativos da Parte IV

- Recuperação de padrões binários por redes de Hopfield.
- Introdução controlada de ruído.
- Evolução temporal da energia.
- Visualização das bacias de atração.
- Estados espúrios.
- Capacidade de armazenamento em função do tamanho da rede.
- Transições entre regimes de recuperação.
- Aprendizagem de distribuições por máquinas de Boltzmann pequenas.
- Comparação entre resultados analíticos, enumeração exata e amostragem.

---

# Parte V — Memória associativa moderna

## Motivação geral

A função quadrática de energia das redes de Hopfield clássicas produz memória associativa, mas apresenta limitações de armazenamento e recuperação.

Investigaremos como a modificação dessa estrutura pode produzir capacidades computacionais diferentes e conduzir a uma regra de atualização que coincide, sob identificações apropriadas, com o mecanismo de atenção.

Esta parte constitui um dos núcleos matemáticos centrais da obra.

## Capítulo 22 — Memórias associativas densas

22.1. Limitações das interações quadráticas.

22.2. Interações de ordem superior.

22.3. Generalização da função de energia.

22.4. Funções não lineares de sobreposição.

22.5. Memórias associativas polinomiais.

22.6. Capacidade de armazenamento e dimensionalidade.

22.7. Regimes de reconhecimento por características e protótipos.

22.8. Relação entre funções de energia e funções de ativação.

22.9. Memórias associativas exponenciais.

22.10. Condições de recuperação e estabilidade.

22.11. Comparação com as redes de Hopfield clássicas.

### Resultados fundamentais

Investigar por que alterar a dependência funcional da energia em relação às sobreposições modifica a capacidade de armazenamento.

Apresentar as condições matemáticas sob as quais são obtidos resultados de capacidade polinomial ou exponencial.

Não extrapolar resultados assintóticos para sistemas finitos arbitrários.

Utilizar como referência fundamental o artigo *Dense Associative Memory for Pattern Recognition*, de Krotov e Hopfield, publicado em 2016, e trabalhos posteriores pertinentes às memórias exponenciais.

## Capítulo 23 — Redes de Hopfield contínuas modernas

23.1. Do espaço discreto ao espaço contínuo de estados.

23.2. Representação vetorial das memórias.

23.3. Produtos internos como medidas de compatibilidade.

23.4. Retomada da função log-sum-exp.

23.5. Construção da energia de Hopfield moderna.

23.6. Derivação do gradiente da energia.

23.7. Derivação da regra de atualização.

23.8. Decomposição convexa-côncava da energia.

23.9. Demonstração da monotonicidade da energia.

23.10. Pontos fixos.

23.11. Jacobiana da regra de atualização.

23.12. Estabilidade local.

23.13. Bacias de atração.

23.14. Recuperação de padrões e estados metaestáveis.

23.15. Capacidade exponencial sob hipóteses apropriadas.

23.16. Limites de alta e baixa temperatura efetiva.

### Resultados fundamentais

Construir a função de energia contínua a partir de um termo quadrático e de um potencial log-sum-exp.

Demonstrar que o gradiente do potencial log-sum-exp fornece uma média das memórias ponderada por uma distribuição de Gibbs.

Derivar explicitamente a atualização de Hopfield moderna.

Demonstrar a monotonicidade da energia utilizando a convexidade do potencial log-sum-exp e a desigualdade do hiperplano tangente.

Investigar demonstrações alternativas utilizando otimização convexa-côncava.

Derivar a Jacobiana da regra de atualização e estabelecer sua relação com uma matriz de covariância.

Utilizar essa relação para investigar condições suficientes de contração e estabilidade local.

Distinguir a monotonicidade da energia, a convergência dos valores da energia, a convergência da sequência de estados e a recuperação de uma memória específica. Não tratar essas propriedades como automaticamente equivalentes.

## Capítulo 24 — A equivalência entre memória associativa e atenção

24.1. O problema da recuperação diferenciável de informação.

24.2. Consultas, chaves e valores.

24.3. Distribuições de Gibbs sobre memórias.

24.4. Atenção como esperança sob uma distribuição dependente da consulta.

24.5. Atenção como problema variacional.

24.6. Regularização entrópica.

24.7. Derivação da função softmax.

24.8. Correspondência com a atualização de Hopfield moderna.

24.9. Generalização para projeções aprendidas.

24.10. Distinção entre chaves e valores.

24.11. O papel da escala dos produtos internos.

24.12. Hipóteses e limites da equivalência.

### Resultados fundamentais

Reconstruir a expressão matemática da atenção a partir da distribuição de Gibbs e do cálculo da esperança de vetores associados às memórias.

Demonstrar que a softmax é a solução de um problema de otimização linear sobre o simplex de probabilidade regularizado pela entropia.

Estabelecer a correspondência formal entre a atualização de Hopfield moderna e o mecanismo de atenção.

Explicitar quais propriedades permanecem válidas quando introduzimos projeções aprendidas e distinguimos os vetores utilizados como chaves daqueles utilizados como valores.

Não atribuir automaticamente ao mecanismo geral de atenção a função de Lyapunov ou as propriedades de convergência demonstradas para a dinâmica específica de Hopfield.

Utilizar como referência central o artigo *Hopfield Networks Is All You Need*, de Ramsauer e colaboradores.

### Experimentos interativos da Parte V

- Comparação entre energias quadráticas e não lineares.
- Visualização de memórias como pontos em espaços vetoriais.
- Paisagens de energia de Hopfield modernas.
- Gradiente, pontos fixos e estabilidade.
- Evolução das trajetórias de recuperação.
- Influência da temperatura efetiva.
- Visualização geométrica da distribuição softmax.
- Comparação entre atualização de Hopfield e atenção.
- Manipulação independente de consultas, chaves e valores.

---

# Parte VI — A construção matemática do Transformer

## Motivação geral

Até este ponto, teremos construído matematicamente um mecanismo de recuperação diferenciável de informação.

Resta investigar como podemos incorporar esse mecanismo a uma arquitetura capaz de processar sequências, construir representações contextualizadas e aprender distribuições condicionais complexas.

O Transformer deverá surgir progressivamente da investigação desses problemas.

## Capítulo 25 — O mecanismo de atenção

25.1. O problema do processamento de sequências.

25.2. Representações vetoriais de elementos discretos.

25.3. Embeddings.

25.4. Projeções lineares aprendidas.

25.5. Scaled dot-product attention.

25.6. Motivação probabilística do fator de escala.

25.7. Atenção cruzada.

25.8. Autoatenção.

25.9. Formulação matricial.

25.10. Dimensões e interpretação das matrizes envolvidas.

25.11. Atenção multicabeças.

25.12. Diferenciação do mecanismo de atenção.

25.13. Complexidade espacial e temporal.

### Resultados fundamentais

Derivar a formulação matricial do mecanismo de atenção a partir de sua expressão vetorial.

Demonstrar, sob hipóteses probabilísticas apropriadas sobre as componentes dos vetores, como a variância do produto escalar depende de sua dimensão.

Utilizar esse resultado para motivar o fator de escala inversamente proporcional à raiz quadrada da dimensão das chaves.

Explicitar que essas hipóteses não necessariamente descrevem exatamente as representações aprendidas durante o treinamento.

Derivar a Jacobiana da softmax e sua estrutura de covariância.

Apresentar as dimensões de todos os objetos matemáticos envolvidos.

Não apresente a atenção multicabeças como uma modificação arbitrária. Investigue o problema representacional que diferentes projeções podem ajudar a resolver.

## Capítulo 26 — Simetrias, posições e estrutura sequencial

26.1. Permutações dos elementos de uma sequência.

26.2. Invariância e equivariância.

26.3. Matrizes de permutação.

26.4. Equivariância da autoatenção sem informação posicional.

26.5. Limitações representacionais dessa simetria.

26.6. Codificação posicional absoluta.

26.7. Construção da codificação posicional senoidal.

26.8. Representações posicionais relativas.

26.9. Rotary Positional Embeddings — RoPE.

26.10. Máscaras de atenção.

26.11. Atenção causal.

26.12. Interação entre máscaras e simetrias.

### Resultados fundamentais

Demonstrar formalmente a equivariância da autoatenção sob permutações das entradas, na ausência de informação posicional e de máscaras incompatíveis com a permutação.

Utilizar esse resultado para motivar a incorporação de mecanismos capazes de representar a ordem dos elementos.

Investigar as propriedades trigonométricas e geométricas das codificações posicionais senoidais.

Derivar a representação rotacional utilizada no RoPE e sua dependência das posições relativas.

Não confundir invariância com equivariância.

## Capítulo 27 — A arquitetura Transformer

27.1. A insuficiência da atenção como arquitetura completa.

27.2. Redes feedforward.

27.3. Transformações não lineares das representações.

27.4. Conexões residuais.

27.5. Normalização de camadas.

27.6. Formulações pre-norm e post-norm.

27.7. Composição dos blocos Transformer.

27.8. Arquiteturas encoder-decoder.

27.9. Arquiteturas encoder-only.

27.10. Arquiteturas decoder-only.

27.11. Projeção para o espaço de saída.

27.12. Distribuição de probabilidade sobre o vocabulário.

27.13. Contagem analítica dos parâmetros.

27.14. Derivação completa do fluxo de informação.

27.15. Custo computacional e limitações arquiteturais.

### Resultados fundamentais

Reconstruir cada componente do Transformer, explicitando o problema que procura resolver.

Desenvolver as expressões matemáticas de cada operação.

Acompanhar um exemplo pequeno e completamente calculável através de todas as etapas relevantes da arquitetura.

Distinguir a arquitetura original, apresentada por Vaswani e colaboradores em 2017, de modificações arquiteturais posteriores.

Demonstrar a contagem dos parâmetros e investigar o custo das principais operações.

## Capítulo 28 — Aprendizagem de modelos de linguagem

28.1. Tokenização.

28.2. Modelagem probabilística de sequências.

28.3. Regra da cadeia para distribuições conjuntas.

28.4. Fatorização autorregressiva.

28.5. Predição do próximo token.

28.6. Máxima verossimilhança aplicada a sequências.

28.7. Função de perda por entropia cruzada.

28.8. Perplexidade.

28.9. Backpropagation através do Transformer.

28.10. Otimizadores SGD, Adam e AdamW.

28.11. Treinamento, validação e generalização.

28.12. Temperatura de amostragem.

28.13. Amostragem top-k e top-p.

28.14. Distinção entre treinamento e inferência.

28.15. Geração autorregressiva.

### Resultados fundamentais

Derivar a fatorização autorregressiva de uma distribuição conjunta a partir da regra da cadeia da probabilidade.

Demonstrar a relação entre máxima verossimilhança, entropia cruzada e treinamento de modelos autorregressivos.

Retomar a distribuição de Gibbs para interpretar matematicamente o parâmetro de temperatura utilizado durante a geração.

Distinguir essa temperatura de amostragem da temperatura termodinâmica de um sistema físico.

### Experimentos interativos da Parte VI

- Construção de matrizes de embeddings.
- Cálculo visual de queries, keys e values.
- Visualização de produtos escalares.
- Construção progressiva de uma matriz de atenção.
- Atenção multicabeças.
- Permutações e equivariância.
- Codificação posicional senoidal.
- Rotações utilizadas no RoPE.
- Máscaras causais.
- Fluxo de informação em um bloco Transformer.
- Influência da temperatura sobre a distribuição de saída.
- Geração autorregressiva passo a passo.

---

# Parte VII — Laboratório computacional e fronteiras de pesquisa

## Capítulo 29 — Construindo um Transformer do zero

29.1. Formulação de um problema de aprendizagem.

29.2. Preparação e representação dos dados.

29.3. Tokenização.

29.4. Implementação dos embeddings.

29.5. Implementação numericamente estável da softmax.

29.6. Implementação do mecanismo de atenção.

29.7. Implementação da atenção multicabeças.

29.8. Implementação das máscaras causais.

29.9. Implementação das representações posicionais.

29.10. Implementação da normalização.

29.11. Construção dos blocos residuais.

29.12. Implementação da arquitetura completa.

29.13. Construção da função de perda.

29.14. Treinamento do modelo.

29.15. Verificação numérica dos gradientes.

29.16. Inspeção das matrizes de atenção.

29.17. Experimentos de geração.

29.18. Avaliação da generalização.

29.19. Investigação das limitações do modelo construído.

### Requisitos computacionais

Construir um Transformer pequeno, funcional e cientificamente verificável.

As operações fundamentais devem ser implementadas explicitamente. Não utilizar uma implementação pronta de Transformer como substituto da construção matemática e computacional.

É permitido utilizar bibliotecas de álgebra linear e diferenciação automática quando isso contribuir para a implementação, desde que sua função seja explicitada.

Sempre que pertinente, compare os resultados com implementações de referência.

O modelo deve possuir:

- Código-fonte legível e reproduzível.
- Configuração documentada.
- Sementes aleatórias controláveis.
- Testes das operações matemáticas fundamentais.
- Verificação das dimensões dos tensores.
- Monitoramento da função de perda.
- Dados e resultados efetivamente produzidos pelo treinamento.
- Análise dos erros e das limitações.

Não inventar resultados experimentais ou curvas de treinamento.

A implementação deve ser integrada ao percurso conceitual da obra por referências cruzadas para os capítulos em que cada operação foi construída matematicamente.

## Capítulo 30 — A física estatística das redes neurais contemporâneas

30.1. Redes neurais no limite de largura infinita.

30.2. Concentração de medida em alta dimensão.

30.3. Paisagens de perda em sistemas de muitos parâmetros.

30.4. Introdução ao Neural Tangent Kernel.

30.5. Aprendizagem de características e regime linearizado.

30.6. Relações entre transições de fase e aprendizagem.

30.7. Leis de escala.

30.8. Expressividade dos Transformers.

30.9. Aprendizagem em contexto.

30.10. Interpretabilidade mecanística.

30.11. Limitações das explicações baseadas em energia.

30.12. Problemas teóricos em aberto.

Este capítulo deverá possuir caráter de aprofundamento científico.

Não apresentar conjecturas, aproximações ou linhas de investigação contemporâneas como teorias definitivas.

Não tentar reduzir toda a inteligência artificial à mecânica estatística.

Investigar precisamente onde as conexões são matematicamente demonstráveis, onde constituem aproximações úteis e onde permanecem questões abertas.

---

# 4. Resultados matemáticos que constituem a espinha dorsal da obra

Dedique atenção excepcional à construção e demonstração dos seguintes resultados:

1. Princípio variacional de Gibbs.
2. Propriedades da divergência KL.
3. Dualidade entre entropia e log-sum-exp.
4. Relação entre derivadas do potencial log-partição e cumulantes.
5. Positividade semidefinida das matrizes de covariância.
6. Relação entre máxima verossimilhança e entropia cruzada.
7. Derivação do backpropagation.
8. Monotonicidade da energia de Hopfield clássica.
9. Análise do sinal e do ruído nas memórias associativas.
10. Regra de aprendizagem das máquinas de Boltzmann.
11. Atualização das redes de Hopfield modernas.
12. Monotonicidade da energia de Hopfield moderna por convexidade.
13. Relação entre Jacobianas e matrizes de covariância.
14. Caracterização variacional da softmax.
15. Correspondência matemática entre atualização de Hopfield moderna e atenção.
16. Motivação probabilística da escala dos produtos internos.
17. Equivariância da autoatenção sob permutações.
18. Construção geométrica das representações posicionais.
19. Fatorização autorregressiva de distribuições.
20. Construção matemática e implementação integral de um Transformer.

Cada um desses resultados deverá possuir uma demonstração adequada ou, quando a demonstração integral exceder justificadamente o escopo, uma delimitação explícita do que está sendo assumido e referências precisas.

Procure continuamente conexões entre esses resultados e os capítulos anteriores.

---

# 5. Visualizações e interatividade

Avalie sistematicamente a possibilidade de explicar conceitos por representações visuais.

Sempre que houver ganho pedagógico significativo, implemente diagramas, animações, simulações ou experimentos interativos.

Utilize TikZ, PGFPlots, SVG, Canvas, HTML, JavaScript ou tecnologias compatíveis com a infraestrutura existente.

As visualizações devem possuir fundamentação matemática rigorosa, parâmetros identificáveis, comportamento verificável e integração direta com o texto.

Não utilize imagens decorativas, gráficos arbitrários ou simulações cuja dinâmica não corresponda ao modelo apresentado.

Toda visualização deve responder a uma pergunta intelectual concreta.

Preserve uma explicação estática autossuficiente na versão PDF, mesmo quando a versão online possuir recursos interativos adicionais.

---

# 6. Bibliografia científica fundamental

Utilize, entre outras referências verificadas:

## Teoria da informação e aprendizagem

- Claude Shannon — *A Mathematical Theory of Communication*.
- Thomas Cover e Joy Thomas — *Elements of Information Theory*.
- David MacKay — *Information Theory, Inference, and Learning Algorithms*.
- Christopher Bishop — *Pattern Recognition and Machine Learning*.
- Stephen Boyd e Lieven Vandenberghe — *Convex Optimization*.
- Ian Goodfellow, Yoshua Bengio e Aaron Courville — *Deep Learning*.

## Mecânica estatística e memória associativa

- John Hopfield (1982) — *Neural Networks and Physical Systems with Emergent Collective Computational Abilities*.
- Daniel Amit, Hanoch Gutfreund e Haim Sompolinsky (1985) — *Spin-Glass Models of Neural Networks*.
- Daniel Amit — *Modeling Brain Function: The World of Attractor Neural Networks*.
- David Ackley, Geoffrey Hinton e Terrence Sejnowski (1985) — *A Learning Algorithm for Boltzmann Machines*.
- Dmitry Krotov e John Hopfield (2016) — *Dense Associative Memory for Pattern Recognition*.
- Hubert Ramsauer e colaboradores (2021) — *Hopfield Networks Is All You Need*.

## Transformers e aprendizagem contemporânea

- Ashish Vaswani e colaboradores (2017) — *Attention Is All You Need*.
- Jianlin Su e colaboradores — *RoFormer: Enhanced Transformer with Rotary Position Embedding*.
- Trabalhos originais pertinentes a Adam, AdamW, Neural Tangent Kernel, leis de escala e aprendizagem em contexto.

Verifique os dados bibliográficos antes de incorporá-los ao arquivo BibTeX.

Sempre que possível, consulte os artigos originais e reconstrua os argumentos matemáticos relevantes.

Não atribua resultados a artigos que não os demonstram.

---

# 7. Procedimento de produção

Execute o desenvolvimento em ordem progressiva.

1. Inspecione o estado atual do projeto.
2. Reconstrua o grafo de dependências dos novos capítulos em relação aos anteriores.
3. Identifique lacunas conceituais e matemáticas.
4. Desenvolva cada capítulo diretamente nas fontes LaTeX.
5. Implemente as referências cruzadas.
6. Desenvolva as visualizações pertinentes.
7. Execute o protocolo permanente de revisão científica.
8. Compile o PDF e verifique a integração com o Vxplain.
9. Execute os testes disponíveis.
10. Registre as alterações e pendências no histórico do projeto.
11. Versione as modificações de maneira organizada e não destrutiva.

Não produza simultaneamente todos os capítulos como textos superficiais.

Conclua cada unidade de desenvolvimento com conteúdo cientificamente consistente, compilável e integrado à obra.

Sempre que for necessário retornar a um capítulo anterior para aperfeiçoar uma definição, acrescentar um lema ou corrigir uma demonstração, faça isso de maneira fundamentada.

---

# 8. Prioridades científicas

Embora todos os capítulos pertençam ao roteiro definitivo, os seguintes constituem o percurso indispensável para alcançar o objetivo central do projeto:

- Capítulo 15 — Teoria matemática da informação.
- Capítulo 16 — Aprendizagem estatística.
- Capítulo 17 — Redes neurais.
- Capítulo 18 — Hopfield clássico.
- Capítulo 19 — Mecânica estatística de Hopfield.
- Capítulo 20 — Máquinas de Boltzmann.
- Capítulo 22 — Memórias associativas densas.
- Capítulo 23 — Hopfield moderno.
- Capítulo 24 — Equivalência com atenção.
- Capítulos 25 a 28 — Construção do Transformer.
- Capítulo 29 — Implementação computacional.

Os aprofundamentos mais extensos sobre máquinas de Boltzmann restritas, vidros de spin, capacidade de armazenamento e fronteiras contemporâneas poderão ser desenvolvidos posteriormente, se houver restrições temporais.

Não permita que aprofundamentos periféricos impeçam a conclusão do percurso principal.

---

# 9. Objetivo intelectual final

A obra deve permitir que o leitor compreenda progressivamente como estruturas matemáticas introduzidas originalmente no estudo de sistemas estatísticos reaparecem em problemas de informação, inferência, memória associativa e atenção.

O leitor deve conseguir reconhecer, demonstrar e interpretar essas conexões.

Não queremos simplesmente ensinar a utilizar um Transformer.

Queremos construir as ferramentas matemáticas necessárias para compreender por que sua arquitetura possui determinada forma, quais problemas seus componentes procuram resolver, quais propriedades podem ser demonstradas e quais aspectos ainda não compreendemos satisfatoriamente.

Ao terminar a obra, o leitor deverá ser capaz de implementar um Transformer cuja construção matemática consegue reconstruir.

A qualidade da obra deve decorrer da profundidade e da unidade de seu desenvolvimento conceitual, e não simplesmente de sua extensão ou sofisticação visual.

Comece pela inspeção do estado atual do repositório e prossiga a partir do primeiro capítulo ainda não desenvolvido, seguindo integralmente estas diretrizes.