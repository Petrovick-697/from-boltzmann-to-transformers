# Revisão científica transversal até Hopfield

Revisão de 3 de dezembro de 2026 sobre a edição `bb13897`. A inspeção inicial cobriu as 18 entradas LaTeX, o preâmbulo, a bibliografia, as 214 subseções, os 52 ambientes de demonstração e as 20 bancadas. O registro de unidades foi confrontado com os 350 rótulos originais e seus destinos nos dois formatos. Essa comparação revelou duas proposições de Hopfield com âncora web, mas sem destino PDF nomeado no ponto da proposição.

## Alterações científicas

| Unidade | Revisão |
| --- | --- |
| [Probabilidade](../../tex/sections/01-probabilidade.tex) | A coluna condicional em um evento nulo pode receber qualquer lei quando se deseja completar a tabela. Recuperar a lei conjunta multiplica essa coluna por zero. A ligação com a versão de uma esperança condicional explicita a continuidade entre os capítulos. |
| [Liouville](../../tex/sections/07-liouville.tex), [princípios variacionais](../../tex/sections/11-principios-variacionais.tex) e [informação](../../tex/sections/14-informacao.tex) | A entropia fina relativa foi ligada à definição contínua de KL. O leitor pode percorrer a ligação de volta pelo argumento de invariância sob mudança de coordenadas. A prova de convexidade conjunta de KL agora trata índices nulos, divergências infinitas e extremos da mistura. |
| [Ensemble canônico](../../tex/sections/09-canonico.tex) | Uma desigualdade em variação total explicita a contribuição do erro local de Taylor e das caudas fora da janela. A passagem a energias ilimitadas declara convergência em cada janela fixa, dominação global e normalização. O sentido de troca térmica é expresso em termos de temperatura inversa nos dois ramos. |
| [Ising](../../tex/sections/12-ising.tex) e [Monte Carlo](../../tex/sections/13-monte-carlo.tex) | A magnetização de uma configuração é distinguida de sua média. O segundo momento fornece uma leitura quando a simetria anula a média. A contração de Markov explica o cancelamento da parcela comum entre duas leis e remete ao uso anterior da mesma distância no reservatório finito. |
| [Aprendizagem](../../tex/sections/15-aprendizagem.tex) | Uma proposição demonstra que, em suporte finito com todo parâmetro natural admissível, o ajuste finito existe quando a estatística empírica está no interior relativo do conjunto convexo. A prova usa positividade para a necessidade, coercividade para a existência e a matriz de covariância para a unicidade da lei. |
| [Redes neurais](../../tex/sections/16-redes-neurais.tex) | A estimativa de descida estocástica explicita a contribuição da norma do gradiente e a contribuição do traço da covariância dividido pelo tamanho do minilote. A fórmula mostra por que a ausência de viés do gradiente não basta para certificar descida média. |
| [Hopfield](../../tex/sections/17-hopfield.tex) | A comparação de baixa temperatura separa o limite da atualização condicional do limite da lei canônica. O empate local continua aleatório sob Gibbs. Na bancada existente, os dois neurônios com viés exibem a chegada determinística a um ponto fixo de energia superior ao mínimo global. |

## Navegação e bibliografia

Os dois destinos PDF foram reparados com o mesmo identificador usado na edição publicada. O inventário de destinos passa a acompanhar o manifesto. O teste de publicação verifica a presença de cada rótulo declarado no HTML e a rotina de PDF verifica os destinos nomeados e as anotações. O [grafo de dependências](../dependencias.json) ganhou 12 relações e passou a rejeitar arestas duplicadas. As dependências lógicas e de pré-requisito são verificadas em conjunto quanto a ciclos. A comparação entre Gibbs e Hopfield tem links recíprocos onde a trajetória e a lei são discutidas.

As referências revistas nesta rodada incluem a Parte I de Shannon, o registro original de Rao, o artigo de Hopfield e o tratamento das coordenadas de média de Wainwright e Jordan. A passagem sobre o ajuste finito é uma reconstrução para as hipóteses do capítulo. [Shannon](https://web.mit.edu/6.441/spring05/reading/shannon1948.pdf) · [Rao](https://repository.ias.ac.in/71593/) · [Hopfield](https://doi.org/10.1073/pnas.79.8.2554) · [Wainwright e Jordan](https://doi.org/10.1561/2200000001)

## Verificação e escopo

- Compilação integral dos 18 PDFs com bibliografia, reprodução da edição web e 65 testes automatizados aprovados. A auditoria registrou 353 rótulos em ambos os formatos e 356 anotações internas aos PDFs e 208 entre PDFs. Um link pode ocupar mais de uma anotação.
- Foram renderizadas e inspecionadas 39 páginas com conteúdo ou paginação alterados. As 18 páginas web foram abertas a 320, 375 e 1440 px. Dez referências novas foram seguidas por clique e chegaram às âncoras esperadas. As 19 rotinas de navegador conferiram as bancadas, as alternativas estáticas e a navegação da edição.
- Como contraprova, a rotina de PDF foi executada com o PDF anterior de Hopfield em uma cópia de validação. Ela apontou os dois destinos originais ausentes e o novo destino exigido pela referência de Monte Carlo.
- A inspeção global foi seguida de reconstrução detalhada dos trechos da tabela. A revisão integral das demonstrações nos capítulos 1, 3 a 7, 9 e 11, a conferência de toda a bibliografia e a comparação entre leitores de PDF ficam para rodadas posteriores. Radon–Nikodym, a lei forte geral, Birkhoff e os resultados de Onsager e Yang continuam como resultados citados. A intervenção e a revisão científica foram feitas no mesmo trabalho.
