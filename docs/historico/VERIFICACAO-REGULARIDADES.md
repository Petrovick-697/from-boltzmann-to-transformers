# Verificação do capítulo 4 — 02/12/2026

**Por que as regularidades estatísticas emergem?** O capítulo tem dez subseções e um PDF A4 de doze páginas. A entrada `tex/regularidades.tex` inclui a exposição, as provas e a legenda em `tex/sections/03-regularidades.tex`. A web e o PDF são derivados dessa fonte.

A revisão conferiu as hipóteses de Markov e Chebyshev, o truncamento na lei fraca para observações integráveis, os três modos de convergência e a ordem dos limites na remoção do ruído gaussiano na prova do limite central. Também conferiu o caso de variância zero, a estimativa exponencial para indicadores equiprováveis e os regimes de covariância somável, amplitude compartilhada e eventos raros.

A lei forte geral é enunciada com referência a Durrett, teorema 2.5.10. Para a caixa independente, a cota exponencial dá uma prova direta. A prova do limite central usa a medida produto e Tonelli e Fubini, com referência a Axler, seções 5A e 5B. A expansão da função característica, sua forma gaussiana e a passagem da convergência pontual à convergência em distribuição são demonstradas no capítulo.

| Conferência local | Resultado |
| --- | --- |
| Suíte geral do site | 148 testes aprovados |
| Curso de Cálculo | 65 testes aprovados |
| Testes das quatro unidades e do conversor | 26 testes aprovados |
| Reprodução web e manifesto SHA-256 | Aprovados |
| Empacotamento do site | 434 arquivos, incluindo as quatro páginas e os quatro PDFs |

Os totais das suítes se sobrepõem. Os seis testes novos comparam as probabilidades com enumeração independente para 2 a 10 partículas e os momentos com somas exatas da lei para 2 a 256. Eles verificam os limites de eventos fechados, o piso de probabilidade da preparação compartilhada e as cotas exibidas. A curva normal numérica foi comparada com valores calculados pela função erro, com erro absoluto inferior a `2e-9` nos nove pontos de referência. Isso não constitui uma cota uniforme sobre a janela inteira.

A página foi verificada em Chromium a 375 e 1440 px, com rede externa bloqueada. A conferência cobriu 378 combinações por largura, incluindo os degraus da distribuição, valores das tabelas e probabilidades fora da janela. Foram verificados rótulos, navegação, teclado, fórmulas sem rolagem horizontal e leitura estática sem JavaScript. As capturas e o resultado automatizado ficam em `tmp/regularidades/browser/`. As leis são finitas e exatas no modelo. A tela pode arredondar probabilidades e cotas, como indicado pela notação de aproximação.

O PDF foi compilado com Tectonic 0.15.0. Todas as 12 páginas finais foram renderizadas com Poppler e inspecionadas. Foram conferidos os 19 links internos, incluindo seis referências a proposições, além dos dois links externos da bibliografia. O log não aponta caixas excedentes, caracteres ausentes ou referências indefinidas. As fontes e os PDFs dos capítulos anteriores foram preservados. O capítulo 3 recebeu a navegação para o capítulo 4.

A validação foi realizada no Windows, com Node.js 24.22.3, Pandoc 3.8.3 e o Chromium local. A CI remota e o uso com leitor de tela real não foram verificados.
