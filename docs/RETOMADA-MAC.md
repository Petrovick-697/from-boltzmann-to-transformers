# Retomada no Mac

## Estado recebido

O repositório foi clonado de https://github.com/Petrovick-697/from-boltzmann-to-transformers em 4 de dezembro de 2026. A base é o commit 84f5832e1beb97594d5b6c4ed24b9e5cc93b7a4c, “Adiciona capítulo 23 sobre redes de Hopfield contínuas”, salvo às 08:40 no horário de São Paulo. A árvore recebida estava limpa e a única branch remota encontrada era main.

O roteiro fornecido está preservado em [roteiro-continuacao.md](roteiro-continuacao.md). Embora comece pelo capítulo 15, a edição recebida já desenvolvia as unidades 1 a 23. O [registro do capítulo 23](revisoes/2026-12-04-capitulo-23.md) indicava explicitamente a equivalência entre memória associativa e atenção como continuação.

A inspeção estrutural cobriu todas as entradas LaTeX, o preâmbulo, o registro das 23 unidades, o grafo, a compilação, o parser, os testes e os registros de revisão. A leitura matemática detalhada concentrou-se nos pré-requisitos usados no novo capítulo. Não se realizou uma nova auditoria integral das provas dos 23 capítulos anteriores.

## Instalação local

A cópia de trabalho está em:

/Users/gabriel/Documents/ChatGPT/Ganhar a Competição/from-boltzmann-to-transformers

O Node disponível é o **24.22.3**, em Apple Silicon. O Pandoc do sistema era **3.10** e o Tectonic disponível no ambiente era **0.17.0**. Foram preparados **Pandoc 3.8.3**, **Tectonic 0.15.0** e **npm 11.7.0** na pasta local tmp/tools. As dependências foram instaladas pelo lockfile, com npm ci --ignore-scripts, sem modificar instalações globais.

O [inicializador do Mac](../scripts/mac.sh) seleciona essas ferramentas e usa o Google Chrome instalado para os testes de navegador. Aceita substituições explícitas em PANDOC, TECTONIC e BROWSER_EXECUTABLE. As ferramentas e os derivados continuam fora do Git. O [preparador local](../scripts/setup-mac.py) permite reconstruir as ferramentas num Mac com Apple Silicon e acesso à rede.

Comandos a partir da raiz do repositório:

~~~sh
python3 scripts/setup-mac.py
sh scripts/mac.sh run build
sh scripts/mac.sh test
sh scripts/mac.sh run check
sh scripts/mac.sh run test:browser
python3 -m http.server 8771 --bind 127.0.0.1 --directory dist
~~~

O primeiro comando só é necessário ao preparar ou reconstruir o ambiente. O preparador exige Node 24.22.3 já disponível; também procura o executável fornecido pelo aplicativo ChatGPT neste Mac. Para abrir a edição depois de iniciar o servidor, use [localhost:8771](http://127.0.0.1:8771/). O capítulo novo está em memoria-atencao.html e seu PDF em memoria-atencao.pdf.

Os testes do projeto agora usam uma lista explícita de arquivos na pasta tests. A descoberta automática do Node também encontrava três arquivos com nomes de teste na cópia local do próprio npm; esses arquivos não pertencem à suíte científica.

### Origem dos compiladores

- [Pandoc para macOS ARM64, versão 3.8.3](https://github.com/jgm/pandoc/releases/download/3.8.3/pandoc-3.8.3-arm64-macOS.zip): SHA-256 3eaeb3bd10982aecba5dd76158745a4f805afb39ab72a519bba2533c98ce002d, conferido contra o digest publicado na API oficial.
- [Tectonic para macOS ARM64, versão 0.15.0](https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%400.15.0/tectonic-0.15.0-aarch64-apple-darwin.tar.gz): SHA-256 da cópia baixada 24bd46566fa30d41101848405e9cbc4645edb92d8f857c9d21262174fb70cd33. A release consultada não fornecia digest; este registro detecta alterações posteriores no arquivo recebido, mas não constitui validação por assinatura independente.
- npm 11.7.0: arquivo obtido do registro oficial e conferido contra o campo dist.integrity SHA-512 dos metadados.

## Unidade produzida

O capítulo 24 está na [fonte canônica](../tex/sections/23-memoria-atencao.tex), com [entrada compilável](../tex/memoria-atencao.tex). A edição web é gerada do mesmo LaTeX. A navegação 23 → 24, os destinos PDF/HTML, o grafo e a bancada foram integrados ao sistema existente.

| Resultado retomado | Destino canônico | Uso no capítulo 24 |
| --- | --- | --- |
| Entropia finita | entropia.pdf#def:entropia-finita | Regularização da seleção |
| Multiplicadores com vínculo afim | variacional.pdf#prop:lagrange-afim | Derivação dos pesos no interior |
| Não negatividade de KL | principios-variacionais.pdf#prop:desigualdade-gibbs | Máximo global e único |
| Dualidade entropia/log-sum-exp | principios-variacionais.pdf#sec:log-sum-exp-variacional | Caracterização variacional da softmax |
| Regra da cadeia | redes-neurais.pdf#sec:backpropagation | Projeções e gradiente no espaço da consulta |
| Média de Gibbs | hopfield-continuo.pdf#eq:mapa-hopfield-continuo | Identidade exata dos mapas |
| Descida e contração | hopfield-continuo.pdf#prop:descida-hopfield-continuo e sec:estabilidade-hopfield-continuo | Hipóteses transportadas |
| Jacobiana como covariância | hopfield-continuo.pdf#eq:jacobiana-hopfield-continuo | Covariância cruzada |
| Duas memórias opostas | hopfield-continuo.pdf#sec:duas-memorias-hopfield-continuo | Contraexemplo de ciclo |

As fórmulas variacionais e a identidade com Hopfield são reconstruções didáticas de resultados conhecidos, sem reivindicação de novidade. As referências de Ramsauer e Vaswani já constavam da bibliografia; as passagens usadas foram consultadas nas fontes primárias. Não se alterou a bibliografia anterior.

O modelo de Hopfield de duas memórias já existente foi reutilizado no cálculo da energia de referência da bancada. Foi acrescentado um avaliador de atenção vetorial porque os modelos existentes não permitiam chaves e valores independentes, com dimensões diferentes. Os testes novos usam casos de pesos conhecidos, soma direta de exponenciais, diferenças finitas e contraexemplos dinâmicos.

## Revisão e próxima continuação

A revisão seguiu as passagens científica, lógica, didática, de fontes e de produção documentadas nas revisões anteriores, com releitura da prosa e conferência visual. A revisão em contexto separado está em [referee_sim_capitulo-24.md](revisoes/referee_sim_capitulo-24.md). O [registro de verificação](revisoes/2026-12-04-capitulo-24.md) delimita os testes executados.

O próximo capítulo é o **25 — O mecanismo de atenção**. Deve partir da leitura vetorial já construída e desenvolver várias consultas, embeddings, projeções, formulação matricial, escala pela variância, atenção cruzada/autoatenção, múltiplas cabeças, derivadas e custo. A motivação de 1/sqrt(d_k) foi apenas indicada no capítulo 24; sua dedução probabilística está reservada ao 25.

As auditorias detalhadas anteriores cobriram os capítulos 1 a 5. Essa sequência de revisão e as limitações registradas nos demais capítulos continuam pendentes; a validação do ambiente no Mac não as substitui. Publicar a unidade nova no site depende de integrar a branch à main e da execução do fluxo de publicação.
