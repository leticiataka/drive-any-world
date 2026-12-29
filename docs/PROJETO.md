# Projeto: Drive Any World

## O que é

Um laboratório de física do carro, em 2D, que roda no navegador. A pessoa mexe em um parâmetro e vê na hora as forças, o consumo e a conta por trás de cada força. Depois vira também um jogo.

## Para quem

Curiosos em geral, quem está estudando física e crianças. O site é em inglês.

## Escopo

**Versão 1, a simulação:**
- seis mundos com o mesmo carro: estrada, água, mel, Lua, Marte e Vênus;
- escolhas do dia a dia: vidros, ar-condicionado, teto, asas, chuva, gelo, areia, caminhão, altitude e profundidade;
- recibo de combustível, que mostra quanto cada escolha custa;
- fórmulas com os números do momento, gráfico de força por velocidade, oito missões e a corrida dos cinco motoristas.

**Depois, nesta ordem:**
1. motores e câmbios: a combustão, híbridos e elétrico;
2. planeta misterioso: descobrir a gravidade e o ar de um mundo só dirigindo;
3. o jogo: um tanque com poucos litros e a missão de ir o mais longe possível, com recorde;
4. ranking mundial do jogo;
5. curvas.

**Fora do escopo por enquanto:** 3D, curvas, contas de usuário e aplicativo de celular.

## Restrições

- Site estático no GitHub Pages: não há servidor próprio. Tudo o que for guardado fica no navegador da pessoa, e o ranking mundial vai precisar de um serviço externo.
- Sem etapa de build, para qualquer pessoa conseguir abrir e entender o código.
- O repositório é público: nada pessoal entra nele.

## Decisões

| Decisão | Motivo | Onde impacta |
|---|---|---|
| Nome "Drive Any World" | Diz o que se faz e funciona para o jogo também | Título, endereço do site e do repositório |
| Primeiro a simulação, depois o jogo | O jogo usa a mesma física; com ela errada, o recorde não vale nada | Ordem das etapas |
| Um laboratório só, com vários experimentos | Cada experimento novo reaproveita carro, mundos e gráficos | Estrutura da página |
| Jogo em `/game/`, laboratório na raiz | O link já divulgado não muda | Pastas do repositório |
| Física separada do desenho | Dá para testar sem navegador e reusar no jogo | `js/physics.js` e `js/trip.js` |
| Motor calibrado em um carro real | O primeiro motor gastava um terço a mais do que o medido | Consumo, missões e corrida |
| Cada escolha do dia a dia é um número só, com fonte | Simples de entender, e dá para conferir com testes publicados | `docs/everyday-numbers.md` |
| A cena fica à vista durante a rolagem | Sem isso, a pessoa muda um controle e não vê o efeito | `#top` no CSS |
| Conta em métrico, com botão para milhas e galões | O site é em inglês e muita gente vai pensar em mph e mpg | `js/units.js` e todo texto com número |
| Motor calculado perda por perda, em `js/powertrain.js` | Dá para mostrar cada perda e trocar motor, combustível e câmbio com a mesma conta | Consumo, arrancada, missões e a etapa 3B |
| O padrão continua sendo o 1.6 manual com gasolina | Os links e as missões que já existem seguem valendo | `DEFAULTS` |
| O pedal é uma parte da força da marcha em uso | Sem isso as trocas de marcha não fazem sentido | Modo pedal e avenida |
| Missão "saver" só vale sem abrir o capô, em 29 km/L (68 mpg) | O diesel sozinho faz 31 km/L e resolveria com um clique | Missões |
| Estrada até 250 km/h | O 1.6 chega a 203, e o gráfico precisa mostrar onde as curvas se cruzam | Controle de velocidade e gráfico |
| Site separado em quatro lugares (Lab, Challenges, Street e X-ray), com cinco páginas no Lab | A página única ficou comprida demais, e cada tema passa a crescer sem mexer nos outros | Etapa Estrutura e todas as seguintes |
| Raio-X das perdas e parâmetros do motor no lugar X-ray | Com o site em lugares, uma página `/engine/` à parte ficaria fora do desenho | Etapa 3B |
| Sem licença aberta no código | Escolha da dona do projeto: dá para ver, mas não para reutilizar | Repositório público |
| Aviso no controle do caminhão | Crianças usam o site, e andar colado em caminhão mata | Texto do controle |

## Critérios de pronto da versão 1

- [x] `npm test` passa, com a física comparada a carros medidos.
- [x] As oito missões têm solução conferida no navegador.
- [x] Funciona em celular (360 px), computador e tema escuro, sem erro no console.
- [x] Está no ar em https://leticiataka.github.io/drive-any-world/ desde 17/12/2026.
