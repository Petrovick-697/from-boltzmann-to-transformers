# Verificação do capítulo 3 — 02/12/2026

**Variáveis aleatórias, médias e flutuações**, em onze subseções, uma página web e um PDF A4 de dezoito páginas. A exposição e as legendas vêm de `tex/sections/02-flutuacoes.tex`. A entrada compilável é `tex/flutuacoes.tex`.

A revisão cobriu correção matemática, encadeamento, exemplos, referências e apresentação. Foram conferidas as demonstrações da convergência monótona e dominada, da linearidade da esperança, das identidades de variância e covariância, da positividade semidefinida e da variância total. A revisão verificou as hipóteses para diferenciabilidade dos geradores, a normalização gaussiana e os contraexemplos de momentos divergentes e de lognormal sem gerador finito na vizinhança de zero.

A existência da medida de comprimento nos borelianos da reta e o teorema de Radon–Nikodym são resultados importados, com localizadores no livro de Axler. A normalização gaussiana usa a mudança para coordenadas polares em regiões limitadas. A versão condicional em uma partição é construída diretamente. O modelo conjunto registra o protocolo e a sequência observada para que o condicionamento à preparação tenha um evento bem definido.

| Conferência local | Resultado |
| --- | --- |
| Suíte geral do site | 142 testes aprovados |
| Curso de Cálculo | 65 testes aprovados |
| Testes das três unidades e do conversor na versão final | 20 testes aprovados |
| Reprodução web e manifesto SHA-256 | Aprovados |
| Empacotamento do site | 430 arquivos, incluindo as três páginas e os três PDFs |

Os totais das suítes se sobrepõem. Os seis testes novos usam aritmética exata. A enumeração independente compara as leis antes e depois da medida para os nove pesos e todos os microestados de 2 a 10 partículas. Para 2 a 64 partículas, as fórmulas fechadas conferem médias, covariância, variância da fração e a decomposição da variância total.

No navegador, a verificação cobre 135 estados em cada largura, 375 e 1440 px. Ela confere fórmulas e tabelas exatas, barras e suas escalas, teclado, navegação, âncoras e leitura sem JavaScript. As capturas e os resultados ficam em `tmp/flutuacoes/browser/`. Os controles mostram cinco valores de tamanho e nove pesos. O modelo e as provas tratam leis de preparação, sem simular trajetórias físicas.

O PDF foi compilado com Tectonic 0.15.0. As 18 páginas foram renderizadas com Poppler e inspecionadas. Na última recompilação, a comparação por pixels identificou apenas uma página alterada, conferida novamente em resolução integral. As seis referências a proposições levam aos resultados correspondentes. A compilação final não aponta caixas excedentes, referências indefinidas nem caracteres ausentes. A web usa Pandoc 3.8.3, Node.js 24.22.3 e os recursos de KaTeX da edição.

Os capítulos anteriores conservam fontes e PDFs idênticos aos da etapa anterior. A página do capítulo 2 recebeu o link para o capítulo 3. A validação foi realizada localmente no Windows. A execução remota da CI e o uso de leitor de tela real não foram verificados.
