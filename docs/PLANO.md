# Plano

**Ordem decidida em 29/12/2026: estrutura, visual, desafios, avenida, raio-X.** Só o que está na fila tem detalhe. O resto ganha detalhe quando chegar a vez, porque o que se aprende no caminho muda o plano.

| | Etapa | Branch | Situação |
|---|---|---|---|
| **A. Simulação** | 1. Laboratório em inglês com seis mundos | | no ar |
| | 2. Escolhas do dia a dia, recibo, motor calibrado e botão de unidades | | no ar |
| **B. Motor novo** | 3A. Motor novo, combustíveis e câmbios | | no ar desde 29/12/2026 |
| **C. Site por temas** | Estrutura: quatro lugares e cinco páginas | `estrutura` | **próxima** |
| | Visual: três caminhos, um escolhido e aplicado | `estrutura` | a fazer |
| | Desafios | `desafios` | a fazer |
| | Avenida | `avenida` | a fazer |
| | 3B. Raio-X do motor e painel de parâmetros | `raio-x` | a fazer |
| | Juntar e revisar | `versao-2` | a fazer |
| **D. Outros motores** | 4. Carro elétrico | | a fazer |
| | 5. Híbridos | | a fazer |
| **E. Jogo** | 6. Planeta misterioso | | a fazer |
| | 7. O tanque: ir o mais longe possível com poucos litros | | a fazer |
| | 8. Ranking mundial | | a fazer |
| **F. Curvas** | 9. Curvas, aderência de lado e capotamento | | a fazer |

## Como as etapas do site por temas se encaixam

- A estrutura vem primeiro porque o raio-X criaria uma página no formato antigo. Depois dela, cada tema mexe só nos próprios arquivos.
- Estrutura e visual são feitos na branch `estrutura`. Desafios, avenida e raio-X saem dela, cada um na sua branch.
- Esses três registram o que fizeram em `docs/etapas/`, um arquivo por tema, para não conflitar neste plano nem no `PROGRESSO.md`. A junção atualiza os dois.
- Tudo o que chega à `main` vai para o ar. Por isso a `main` só muda com o ok da dona do projeto.

## Etapa Estrutura: quatro lugares e cinco páginas

**Objetivo.** Separar o site por temas, só movendo o que já existe, sem novidades.

**O desenho combinado.**

| Lugar | Endereço | O que a pessoa faz | De onde vem |
|---|---|---|---|
| Lab | `#lab` | experimenta | cena, controles, "Under the hood", recibo, fórmulas e gráfico |
| Challenges | `#challenges` | cumpre metas | as oito missões |
| Street | `#street` | compara motoristas | a avenida com os faróis |
| X-ray | `#xray` | abre o motor | etapa 3B; até lá, um aviso curto |

- Os lugares ficam em uma barra: embaixo no celular, no topo no computador.
- No Lab, a simulação fica em cima. Embaixo, cinco páginas que se arrastam para o lado: **Drive** (velocidade, pedal e marcha), **World** (chão, subida, vento, caminhão, altitude e profundidade), **Car** (forma, massa, pneus e tração), **Extras** (vidros, ar, teto e asas) e **Engine** (motor, combustível, câmbio e marchas longas).
- Entre a simulação e as páginas ficam quatro números. Tocar em um deles abre a explicação: gráfico, fórmulas, mostradores ou recibo.
- Escolher um desafio abre o Lab com a meta presa em cima.

**O que o rascunho ensinou.** Foi medido no Chrome em tamanho de celular, não em um aparelho de verdade.
- A simulação ocupa cerca de um terço da altura. Em 390 × 664 px, com metade, 23 dos 51 controles ficavam fora da vista; com um terço, 1.
- Em 150 arrastos entre as páginas, 14% mexeram em um controle sem querer. Quando o controle passou a responder só pela bolinha, 3%.
- Quem não nota as páginas perde conteúdo, então os nomes das cinco ficam sempre à vista.
- Durante um desafio, os mundos precisam continuar à mão: a solução conferida da missão `ceiling` é em Vênus.
- Falta resolver, no celular: setas altas (empuxo e força resultante) passam por trás dos botões de mundo, e no modo pedal a linha de marchas fica cortada em 390 × 664 px.

**Entrega.** Cada lugar com arquivos próprios de código, estilo, textos e testes. O botão voltar funciona, e os links antigos continuam valendo.

**Verificação.**
- As oito missões resolvidas no navegador, em quilômetros e em milhas.
- Sem erro no console, rolagem lateral ou texto cortado em 360, 390 e 1.280 px, no claro e no escuro.
- Em 150 arrastos simulados, no máximo 3% mexem em um controle sem querer.

## Etapa Visual

**Objetivo.** Ver três caminhos funcionando, escolher um e aplicar nos quatro lugares.

**Entrega.** Cores, letras, espaços e cantos em um só arquivo de estilo, com nomes claros, no claro e no escuro. `docs/VISUAL.md` explica em uma página como usar.

**Verificação.** Contraste de pelo menos 4,5 para 1 no texto, testes passando e nenhuma mudança na física nem nas explicações.

## Etapa Desafios

**Objetivo.** Fazer de Challenges um lugar para o qual a pessoa quer voltar.

**Entrega.** Dez desafios novos além dos oito, estrelas para quem muda pouca coisa e um desafio do dia escolhido pela data, sem servidor. O que a pessoa já fez fica no navegador dela.

**Verificação.** Para cada desafio, um teste mostra que existe solução nas duas unidades e que o carro padrão não resolve sozinho.

## Etapa Avenida

**Objetivo.** Dar à avenida um lugar próprio, bom de usar no celular.

**Entrega.** Escolher o carro de cada motorista, ajustar os faróis e a subida da rua, dirigir com acelerador e freio, e um gráfico de tempo contra combustível.

**Verificação.** A energia de cada viagem fecha com erro de até 0,5%, e os mesmos comandos dão sempre o mesmo resultado.

## O que a etapa 3A deixou pronto

- `js/physics.js` usa `js/powertrain.js` para motor, combustível e câmbio. `underHood(s)` junta tudo o que está sob o capô, e `runAt()` devolve combustível, perdas e carga em um ponto.
- Quem quiser um motor novo acrescenta uma linha em `ENGINES` e outra em `TYPICAL_GEARS`, e um botão no HTML.
- `test/drive-cycle.js` já dirige um carro nos ciclos oficiais de cidade e estrada, com partida a frio. A 3B leva essa conta para a página.

## Etapa 3B: raio-X do motor e painel de parâmetros

**Objetivo.** Mostrar para onde vai cada gota e deixar a pessoa mexer em cada peça do motor.

**Entrada.** O prompt pronto em `docs/proxima-etapa.md` e, em `docs/pesquisa/fisica-dos-motores.md`, as seções "Os sete ralos", "O que muda com o tempo" e "Os parâmetros".

**Entrega.**
- Raio-X: as perdas do momento, lado a lado com ar e pneus, com a conta de cada uma passo a passo.
- O raio-X e os parâmetros de nível B ficam no lugar X-ray (`#xray`), cada parâmetro com o efeito no consumo. Os de nível A ficam à vista, e os de nível B, em grupos que se abrem. A página Engine do Lab ganha só um botão que leva até lá, e o motor configurado vale nos dois lugares.
- Partida a frio: água e óleo esquentando, com a temperatura do dia.
- Rotação de troca e consumo nos ciclos oficiais de cidade e estrada.

**Verificação.**
- A soma das perdas é igual ao combustível em qualquer combinação de parâmetros.
- Versa manual na cidade em 15,4 km/L, com erro de até 10%, e CVT em 24,9 e 17,9, com erro de até 5%.
- Partida a frio de 8% a 17% mais cara nos primeiros 505 s a 24 °C.

**Risco.** São 29 parâmetros no 1.6, e 12 deles mudam o consumo em menos de 5% na cidade. Sem hierarquia, a página vira uma mesa de som. Outro cuidado: um motor irreal resolveria quase todo desafio, então o padrão é o motor configurado não valer neles.

**Decisão de 29/12/2026.** O raio-X e o painel ficam no lugar X-ray, e não mais em uma página `/engine/`. Com o site separado em lugares, uma página à parte ficaria fora do desenho.

## Juntar e revisar

**Objetivo.** Reunir as branches em `versao-2`, revisar com olhar de fora e só então pedir o ok para a `main`.

**Verificação.** Todos os desafios resolvidos nas duas unidades, os quatro lugares abrindo direto pelo endereço e cada controle mexido ao menos uma vez.

## Etapa 4: carro elétrico

**Objetivo.** Mostrar por que o elétrico brilha na cidade e perde vantagem na estrada, e ver a energia voltar para a bateria na descida e na freada.

**Entrada.** `runElectric()` em `js/powertrain.js`, já testado contra o Leaf, `docs/pesquisa/fisica-dos-motores.md` e `docs/pesquisa/notas/electric.md`. Nas notas, a seção 5 tem os limites da regeneração e a 8 a comparação justa com gasolina.

**Entrega.** Motor elétrico com uma marcha só, bateria com carga visível, frenagem regenerativa, consumo em kWh por 100 km e um motorista elétrico na corrida.

**Verificação.**
- O Nissan Leaf 2013 gasta 125 Wh/km na cidade e 150 na estrada, medidos na tomada, com erro de até 5%.
- Em velocidade constante, a média do erro contra as medições de 64 a 113 km/h fica abaixo de 6%.
- Numa descida longa a carga da bateria sobe; no plano, nunca.

## Etapa 5: híbridos

**Objetivo.** Mostrar quando o motor a gasolina liga e desliga, e por que o híbrido ganha muito na cidade e pouco na estrada.

**Entrada.** `hybridStep()` em `js/powertrain.js`, já testado contra o Corolla, e `docs/pesquisa/notas/hybrids.md`. Nas notas, a seção 5 tem a correção pela carga da bateria.

**Entrega.** Três tipos: híbrido leve, híbrido pleno e plug-in. O plug-in aparece em dois modos separados, elétrico e híbrido, porque na Europa os carros de 2023 emitiram 4,6 vezes o valor oficial no uso real.

**Verificação.**
- O Corolla Hybrid americano dá 34,5 km/L na cidade, com motor quente, e 32,4 na estrada, com erro de até 5%. O valor oficial da cidade é 33,2, mas inclui a partida a frio, que a regra não simula.
- Na avenida, começar com a bateria cheia ou vazia muda o resultado corrigido em menos de 2 mL.

## Depois

6. **Planeta misterioso.** O site sorteia gravidade e ar; a pessoa descobre os dois só dirigindo e medindo.
7. **O tanque.** Um modo em `/game/`: poucos litros, uma estrada com subidas, vento e postos de surpresa, e o recorde guardado no navegador.
8. **Ranking mundial.** Precisa de um serviço externo, porque o GitHub Pages não guarda dados. Como a física dá sempre o mesmo resultado para os mesmos comandos, o servidor pode refazer a viagem e recusar recorde falso.
9. **Curvas.** Outra física: aderência de lado, transferência de peso e capotamento.
