# Auditoria epistemológica da construção matemática da probabilidade

3 de dezembro de 2026 · Unidade 2 · Base examinada **bf4259e**

Foram lidas integralmente as 874 linhas da versão inicial do
[capítulo 2](../../tex/sections/01-probabilidade.tex), além da
[entrada LaTeX](../../tex/probabilidade.tex), das duas referências
bibliográficas e da bancada de Bayes. As provas sobre pesos finitos,
operações com eventos, continuidade, condicionamento, independência e
partições foram refeitas. A leitura do restante da obra ficou restrita
aos pontos de ligação com esta unidade.

## Reconstruções

| Passagem examinada | Alteração e motivo |
| --- | --- |
| Abertura e §§2.1–2.3, resultados e eventos | A abertura atribuía ao espaço amostral a escolha das perguntas. A caixa mostra que, mesmo com o mesmo conjunto de sequências, o registro da contagem admite uma família menor de eventos. Nos inteiros positivos, conjuntos finitos ou de complemento finito admitem todos os eventos de um único valor, mas deixam de fora sua união sobre os pares. Isso dá função concreta ao fechamento enumerável. |
| §§2.4–2.6, aditividade e continuidade | A prova por incrementos disjuntos passa a ter recíproca. Se uma função finitamente aditiva numa sigma-álgebra acompanha toda sequência crescente, os pesos das uniões parciais de eventos disjuntos convergem para o peso da união, dando aditividade enumerável. A regra que dá peso zero a conjuntos finitos e um aos de complemento finito mostra o que falha com aditividade finita apenas. Os segmentos iniciais têm peso zero, e sua união está no domínio com peso um. |
| §§2.7–2.8, probabilidade zero | O exemplo uniforme usa três famílias de janelas aninhadas que convergem para o mesmo ponto. As razões condicionais ficam em 1, 0 e 1/2 conforme a janela seja esquerda, direita ou simétrica. A continuidade da probabilidade controla os pesos separadamente. Os dois pesos tendem a zero e a razão ainda depende da construção da janela. O capítulo mantém a divisão restrita a eventos de probabilidade positiva. |
| §2.9, independência | A caixa de paridade substitui o exemplo isolado de três eventos. Toda subfamília própria tem independência mútua, e a probabilidade de todas as quatro partículas estarem à esquerda é 1/8, acima do produto 1/16. Fixar a contagem em dois produz outra dependência. Depois de saber que a primeira partícula está à esquerda, a probabilidade de a segunda também estar cai de 1/2 para 1/3. |
| §§2.10–2.12, Bayes e distribuições conjuntas | A contagem agora é definida explicitamente como evento no produto de hipóteses e sequências. Os cálculos de 9/32 e 8/9 permanecem válidos. Para uma contagem extrema, o protocolo compartilhado recebe oito vezes a verossimilhança do independente. Com peso anterior $a$, sua posterior é $8a/(1+7a)$ e só supera 1/2 quando $a>1/9$. Uma observação pode favorecer uma hipótese sem torná-la a mais provável. |

O resultado 2.14 de Axler fornece o comprimento dos intervalos
fechados com extremos distintos. Os resultados 2.68 e 2.69 dão a
medida de Lebesgue nos borelianos da reta, da qual o capítulo usa a
restrição ao intervalo unitário. O texto demonstra as propriedades
probabilísticas a partir dos axiomas e toma a existência dessa medida
como resultado externo.
[Axler, §2A](https://measure.axler.net/MIRA.pdf#page=35) ·
[Axler, §2D](https://measure.axler.net/MIRA.pdf#page=66)

As seções 1.3–1.5 de Bertsekas e Tsitsiklis servem de apoio às
definições de condicionamento e independência e à probabilidade total
para partições finitas. O argumento para partições enumeráveis e a
exclusão de hipóteses com peso zero são demonstrados no capítulo.
[Bertsekas e Tsitsiklis, §§1.3–1.5](https://ocw.mit.edu/courses/res-6-012-introduction-to-probability-spring-2018/d973b10c2587781f86ca4f2aff49098f_MITRES_6_012S18_Textbook.pdf#page=5)

## Bancada e continuidade da obra

Na [bancada de Bayes](../../templates/bayes.html), cada coluna reúne,
numa escala comum de zero a um, os dois pesos conjuntos da mesma
contagem. A razão entre o segmento e a coluna é a posterior quando a
coluna tem altura positiva. Se a contagem selecionada tem massa zero,
o contorno ainda a localiza e as duas posteriores ficam indefinidas.
A tabela em LaTeX e o cálculo manual sustentam a leitura no PDF e
sem JavaScript. A visualização exibe pesos do modelo especificado.

As mudanças na bancada ficam em [bayes-lab.js](../../assets/bayes-lab.js),
[edition.css](../../assets/edition.css) e
[probability-browser-check.cjs](../../scripts/probability-browser-check.cjs),
além do template. O modelo de massas inteiras é o mesmo.
O [grafo de dependências](../dependencias.json) registra a aplicação da
continuidade aos eventos nulos, a retomada da paridade da Introdução
e a passagem da mistura de leis à variância e à formalização de
variáveis aleatórias no capítulo 3.

## Verificação

- A enumeração exata das 16 sequências reconstituiu as leis de
  paridade e de contagem fixada. As três razões condicionais foram
  conferidas com aritmética racional para 99 larguras. A fórmula da
  posterior e o limiar $1/9$ foram conferidos em 819 escolhas
  racionais de peso anterior, com repetições.
- As 14 páginas do capítulo foram renderizadas e inspecionadas.
  A edição completa foi recompilada. O teste de reprodução conferiu
  o HTML e os recursos byte a byte e os PDFs e os fontes por hash.
  Os 69 testes automatizados e as rotinas de navegador passaram.
- A bancada passou por 45 combinações de controles em cada uma das
  larguras de 320, 375 e 1440 pixels. Nos casos de observação nula,
  o teste conferiu as duas posteriores indefinidas e a seleção da
  coluna de altura zero. Teclado e leitura sem JavaScript também
  foram verificados.
- Foram conferidos por clique 12 percursos entre capítulos, o
  retorno ao resultado de continuidade e o acesso ao capítulo 3.
  A validação dos 19 PDFs encontrou 376 rótulos, 385 anotações
  internas e 240 entre arquivos, com os destinos resolvidos.

## Ponto de retomada

Começar na linha 1 de [Variáveis aleatórias, médias e flutuações](../../tex/sections/02-flutuacoes.tex#L1).
Na próxima leitura integral, acompanhar a passagem de evento a variável,
de peso a integral e de mistura a covariância. O primeiro lote de
publicação contém as unidades 1 a 5. Ao fim desta rodada, duas estão
revisadas e registradas localmente.
