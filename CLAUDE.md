# Drive Any World

Antes de qualquer tarefa, leia `docs/PROJETO.md` (o que é e o que foi decidido), `docs/PLANO.md` (etapas) e `docs/PROGRESSO.md` (onde parou). A pesquisa está em `docs/pesquisa/`.

## Comandos

- `npm test`: confere a física. Rode antes e depois de mexer em `js/physics.js` ou `js/trip.js`.
- `npm start`: serve a pasta. Abrir `index.html` direto do disco não funciona, porque os módulos precisam de um servidor.

## Regras do projeto

- Textos da página em inglês americano (tires, liter, math). A conta é sempre no sistema métrico; todo valor mostrado em km, litro, metro ou quilo passa por `js/units.js`, por causa do botão de milhas e galões. Texto fixo do HTML usa o atributo `data-us`. Conversa com o usuário e arquivos de `docs/` do projeto em português.
- Sem etapa de build e sem dependências: HTML, CSS e módulos JavaScript puros. O GitHub Pages serve a pasta como ela está.
- `js/physics.js` não conhece a página. Números da física ficam lá, frases em `js/text.js`, cores em `js/worlds.js` e `css/style.css`.
- Todo número novo da física precisa de fonte em `docs/everyday-numbers.md` ou `docs/calibration.md`, e de um teste que o compare com o que foi medido. Estimativa é permitida, desde que esteja escrita como estimativa.
- O visual foi aprovado pelo usuário. Mudança de aparência só com pedido dele.

## Armadilhas

- Mudar o motor muda quase tudo: km/L, missões (`saver`, `window`, `sand`), corrida e textos. Refaça as contas e resolva as oito missões de novo no navegador.
- A cena do topo fica presa durante a rolagem (`position: sticky` em `#top`). Rótulos desenhados muito alto somem nesse modo.
- `effects()` roda o motor uma vez por mudança, 12 vezes por segundo. Um modelo de motor mais pesado precisa continuar rápido.
- `DEFAULTS` define o carro padrão e também quais mudanças entram no recibo.
