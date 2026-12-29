# Drive Any World

Antes de qualquer tarefa, leia `docs/PROJETO.md` (o que é e o que foi decidido), `docs/PLANO.md` (etapas) e `docs/PROGRESSO.md` (onde parou). A pesquisa está em `docs/pesquisa/`.

## Ordem das etapas

Decidida em 29/12/2026: **estrutura, visual, desafios, avenida, raio-X**. Só depois vêm elétrico, híbridos e jogo. O detalhe de cada uma está em `docs/PLANO.md`.

- Trabalhe na branch da etapa, indicada no plano. Tudo o que chega à `main` vai para o ar, então ela só muda com o ok da dona do projeto.
- Desafios, avenida e raio-X registram o que fizeram em `docs/etapas/`, um arquivo por tema, e não mexem no plano nem no progresso.

## Comandos

- `npm test`: confere a física, o recibo e as oito missões. Rode antes e depois de mexer em `js/physics.js`, `js/powertrain.js` ou `js/trip.js`.
- `npm start`: serve a pasta. Abrir `index.html` direto do disco não funciona, porque os módulos precisam de um servidor.

## Regras do projeto

- Textos da página em inglês americano (tires, liter, math). A conta é sempre no sistema métrico; todo valor mostrado em km, litro, metro ou quilo passa por `js/units.js`, por causa do botão de milhas e galões. Texto fixo do HTML usa o atributo `data-us`. Conversa com o usuário e arquivos de `docs/` do projeto em português.
- Sem etapa de build e sem dependências: HTML, CSS e módulos JavaScript puros. O GitHub Pages serve a pasta como ela está.
- `js/physics.js` e `js/powertrain.js` não conhecem a página. O segundo calcula cada perda de motor e câmbio; o primeiro usa essas contas no carro inteiro. Números da física ficam neles, frases em `js/text.js`, cores em `js/worlds.js` e `css/style.css`.
- Todo número novo da física precisa de fonte em `docs/everyday-numbers.md` ou `docs/calibration.md`, e de um teste que o compare com o que foi medido. Estimativa é permitida, desde que esteja escrita como estimativa.
- O visual foi aprovado pelo usuário. Mudança de aparência só com pedido dele.

## Armadilhas

- Mudar o motor muda quase tudo: km/L, missões (`saver`, `window`, `sand`), corrida e textos. `test/missions.test.js` avisa se uma missão perder a solução; resolva as oito de novo no navegador mesmo assim.
- A cena do topo fica presa durante a rolagem (`position: sticky` em `#top`). Rótulos desenhados muito alto somem nesse modo.
- `effects()` roda o motor uma vez por marcha e por mudança, 12 vezes por segundo, e tem limite de 5 ms no teste. `underHood()` guarda a curva de torque de cada motor; sem isso, o gráfico fica lento.
- No modo pedal o carro tem memória (marcha, pausa, pressão do turbo, pé solto). Chame `shiftGears()` antes de `evaluate()` a cada passo e recomece com `atRest()` ao mudar de mundo ou de modo.
- O câmbio só sobe a marcha se a próxima aguentar depois da pausa. Sem essa regra, o manual fica trocando 1ª e 2ª sem parar com pé leve.
- Na avenida, só o seu motorista é recalculado a cada toque; os outros quatro custam 50 ms e não mudam.
- Texto desenhado em canvas não aparece nos testes de layout. Rótulo de eixo passa por `js/axis.js`, que escolhe o passo que cabe; para o resto, olhe a captura de tela em 360 px.
- `DEFAULTS` define o carro padrão e também quais mudanças entram no recibo.
