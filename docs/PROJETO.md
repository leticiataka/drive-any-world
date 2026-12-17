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
| Sem licença aberta no código | Escolha da dona do projeto: dá para ver, mas não para reutilizar | Repositório público |
| Aviso no controle do caminhão | Crianças usam o site, e andar colado em caminhão mata | Texto do controle |

## Critérios de pronto da versão 1

- [x] `npm test` passa, com a física comparada a carros medidos.
- [x] As oito missões têm solução conferida no navegador.
- [x] Funciona em celular (360 px), computador e tema escuro, sem erro no console.
- [x] Está no ar em https://leticiataka.github.io/drive-any-world/ desde 17/12/2026.
