# Auditoria incremental do capítulo 10

**Data** 10 de dezembro de 2026

A leitura começou na linha 1 do [capítulo 10](../../tex/sections/09-canonico.tex),
na base `7c39b98` indicada pelo
[registro da unidade 9](2026-12-07-auditoria-unidade-09.md).
Foram examinadas as 851 linhas da versão de partida, o resumo,
o modelo da bancada, sua interface e os testes.

## Intervenções nas fontes

- **Acoplamento e contagem.** A estimativa por microestado
  foi complementada por uma cota para a marginal inteira.
  As duas faixas podem diferir apenas perto das bordas em
  energia. Comparar as medidas dessas tiras com a da faixa
  aditiva limita o erro em variação total, inclusive se o
  acoplamento mudar quais estados têm peso positivo. A
  marginal por energia exata é obtida dividindo a integral
  em faixa e seu normalizador pela mesma largura.
- **Expansão do banho.** O logaritmo da razão de pesos foi
  escrito como integral da inclinação ao longo da energia
  cedida. A curvatura entra quando essa inclinação varia.
  O limite de erro distingue a contribuição de Taylor
  da massa nas caudas. Sob as hipóteses de escala
  especificadas, uma variação de ordem \(\sqrt{N_R}\)
  pode manter o termo quadrático de ordem um.
- **Bancada e leitura estática.** A bancada compara a
  contagem exata com duas leis normalizadas, uma com a
  aproximação linear e outra com a correção quadrática.
  A tabela em LaTeX registra as distâncias em variação
  total. Com \(N_R=2\), a energia \(2\varepsilon\) tem
  peso exato zero e peso quadrático positivo. O exemplo
  mostra por que o suporte do reservatório precisa ser
  examinado além da curvatura do logaritmo.
- **Observáveis e ensembles.** A energia cinética de uma
  componente do momento foi obtida pela mudança de variável
  de dois ramos. Na degenerescência quântica, a formulação
  por projetores explicita a independência da base.
  Duas excitações que compartilham o mesmo banho finito
  têm covariância negativa no exemplo calculado. A marginal
  do número de partículas esclarece o peso de cada setor
  e a recuperação da lei canônica ao condicioná-lo.

## Dependências

A [rede conceitual](../dependencias.json) agora liga a
estimativa de erro à construção microcanônica e distingue
o papel de \(\beta\) na derivação física e na função de
partição. A remissão do capítulo 11 à lei canônica aponta
para a fórmula normalizada. O capítulo 10 também recupera o
contraexemplo de Liouville e a definição de covariância.

As fórmulas canônica e grande canônica foram conferidas
nas [notas de David Tong, §§ 1.3 e 1.4](https://davidtong.org/teaching/statistical-physics/statmechhtml/S1).
A forma do peso de banho finito foi comparada ao trabalho
de [Campisi, Talkner e Hänggi](https://arxiv.org/abs/0901.3974).
O capítulo explicita que esses autores usam a temperatura
derivada do volume acumulado, enquanto a curvatura aqui
é derivada da entropia de superfície.

## Verificação

As estimativas do acoplamento foram comparadas com o
cálculo direto de 24 pares de faixas e marginais. A cota
de normalização foi conferida em 200 perturbações de pesos.
A covariância das duas excitações foi calculada por
enumeração em todos os 32 tamanhos de banho da bancada,
com desvio máximo de \(2{,}30\times10^{-17}\).

- Os 26 capítulos recompilaram e os 97 testes automatizados
  passaram. A verificação dos PDFs resolveu 555 destinos,
  529 links internos e 377 links entre PDFs. Os arquivos web
  foram reproduzidos byte a byte.
- Passaram as 27 rotinas de navegador. A edição inteira
  foi verificada a 320 px. As duas aproximações da bancada
  foram confrontadas com a enumeração dos eventos nos 32
  tamanhos do reservatório.
- Foram inspecionadas as 11 páginas do capítulo 10 e a
  página 2 do capítulo 11, que recebeu a remissão à lei
  normalizada. A bancada foi conferida a 320, 360, 375 e
  1440 px, com teclado e tabela legível sem JavaScript.
- Foram seguidas por clique 12 remissões científicas
  e dez links de navegação entre os capítulos 6 a 11.

## Lote e ponto de retomada

O lote consolida os registros dos capítulos
[6](2026-12-05-auditoria-unidade-06.md),
[7](2026-12-07-auditoria-unidade-07.md),
[8](2026-12-07-auditoria-unidade-08.md),
[9](2026-12-07-auditoria-unidade-09.md) e 10.
A próxima leitura integral começa na linha 1 do
[capítulo 11, A função de partição como geradora de observáveis](../../tex/sections/10-particao.tex#L1).
