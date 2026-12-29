# Para onde vai cada gota: a física dos motores, peça por peça

**Nos motores a gasolina, etanol e diesel, a energia escapa pelos mesmos sete ralos: combustível que não queima, escapamento, paredes do cilindro, bombeio de ar, atrito, acessórios e câmbio.** O que muda de um motor para outro é o tamanho de cada ralo. No 1.6 do site a 100 km/h, de cada 100 partes de energia no tanque, 27 empurram o carro, 56 saem como calor, 12 o motor gasta consigo mesmo, 3 ficam no câmbio e nos acessórios e 2 nem queimam. O elétrico tem outros ralos, bem menores, e o híbrido usa o mesmo motor a gasolina, mas só nos momentos em que ele rende bem.

Este relatório dá a fórmula de cada ralo, o tamanho medido e o que o faz crescer. Com ele vem `js/powertrain.js`, que faz essa conta em 5 milionésimos de segundo e acerta dez carros medidos com erro médio de 2,3% na estrada e 2,9% na cidade.

**Como ler os números.** **[M]** foi medido em laboratório ou bancada. **[P]** foi publicado por fabricante, norma ou regulador. **[C]** foi calculado aqui a partir dessas fontes. **[S]** é estimativa, para ajustar. "Cidade" e "estrada" são os ciclos americanos UDDS e HWFET. O carro é o do site: 1.300 kg, CdA de 0,66 m², Crr de 0,010.

## A conta começa na roda e termina no tanque

```
combustível = roda + câmbio + acessórios + atrito + bombeio + paredes + escapamento + não queimou
```

A energia desce do tanque para a roda, mas a conta sobe da roda para o tanque: primeiro quanto o carro precisa, depois cada pedágio no caminho. Dentro do motor, tudo é medido em **bar**, a pressão média no pistão. Serve para comparar motores de tamanhos diferentes: 1 bar vale 8 N·m de torque por litro de cilindrada. Multiplicado pelo volume varrido por segundo, vira potência, como no p·dV da termodinâmica.

O 1.6 a 100 km/h, do começo ao fim [C]:

| Passo | Conta | Resultado |
|---|---|---|
| Ar | ½ · 1,20 · 0,66 · 27,8² | 307 N |
| Pneus | 0,010 · 1.300 · 9,81 | 128 N |
| Potência na roda | 434 N · 27,8 m/s | 12,1 kW |
| Torque do motor, já com a perda do câmbio | 2,4 + 40,7 ÷ 0,97 | 44,4 N·m a 2.829 rpm |
| Pressão no eixo | 13,1 kW ÷ 37,7 L/s | 3,49 bar |
| Acessórios | 418 W ÷ 37,7 L/s | 0,11 bar |
| Atrito | pistões 0,47 + virabrequim 0,13 + válvulas 0,13 + bombas 0,19 | 0,92 bar |
| Bombeio | coletor a 0,48 atm | 0,56 bar |
| Trabalho que o gás precisa fazer | soma das quatro linhas | 5,08 bar |
| Calor necessário | 5,08 ÷ 0,426 de eficiência no cilindro | 11,9 bar |
| Combustível | 11,9 bar · 37,7 L/s | 45,0 kW |
| Consumo | 45,0 kW ÷ 31,2 MJ/L ÷ 27,8 m/s | 5,2 L/100 km, ou 19,3 km/L |

## O que a bancada mediu

Abri as planilhas brutas de seis motores que a agência ambiental americana mediu em bancada ([EPA](https://www.epa.gov/vehicle-and-fuel-emissions-testing/benchmarking-advanced-low-emission-light-duty-vehicle-technology)). Todos a 2.000 rpm, em % da energia do combustível [M]:

| Motor | Pé leve: eixo / escapamento / resto | Pé médio | Melhor ponto nessa rotação |
|---|---|---|---|
| Mazda 2.0 | 29 / 26 / 45 | 35 / 25 / 40 | 38 / 26 / 36 |
| GM 2.5 | 29 / 24 / 46 | 34 / 26 / 40 | 37 / 27 / 37 |
| Ford 1.6 turbo | 26 / 23 / 51 | 30 / 24 / 47 | 35 / 28 / 38 |
| Honda 1.5 turbo | 25 / 18 / 57 | 34 / 21 / 45 | 36 / 27 / 37 |
| Toyota 2.5 (Atkinson) | 31 / 22 / 48 | 35 / 22 / 43 | 39 / 23 / 38 |
| BMW 3.0 diesel | 28 / 28 / 44 | 34 / 24 / 42 | 42 / 32 / 26 |

Pé leve é de 2,3 a 2,9 bar, e pé médio, de 4,3 a 5,6. "Resto" junta paredes, atrito, bombeio e o que não queimou. A sonda do escapamento lê um pouco baixo, então parte dele aparece no resto.

Quatro regularidades saem desses dados, e o modelo inteiro se apoia nelas:

1. **Dentro do cilindro, os cinco motores a gasolina rendem quase o mesmo.** De 38% a 42% do calor vira trabalho no pistão, do 1.5 turbo ao 2.5 [C de M]. O que separa um motor do outro é quanto ele gasta consigo mesmo depois.
2. **A parte que foge pelas paredes cai com a rotação do mesmo jeito em todos**: expoente entre −0,28 e −0,31 nos cinco [C de M].
3. **O atrito é de 0,4 a 0,6 bar a 1.000 rpm e de 1,4 a 1,7 a 5.000**, medido com o motor girado sem combustível [M].
4. **O bombeio vai de 0,6 a 0,8 bar com a borboleta fechada a quase zero com o pé no fundo** [M].

## Os sete ralos, um por um

### Paredes do cilindro: de 25% a 40% rodando

A queima passa de 2.000 °C, e a parede fica perto de 100 a 200. O calor atravessa enquanto houver tempo e área, como em uma xícara quente na mão.

```
paredes = 0.32 · (80/diâmetro)^0.5 · (rpm/2000)^-0.3 · (trabalho/5 bar)^-0.1     // diesel: 0.275 e expoente -0.5
```

O primeiro fator é a área: cilindro pequeno tem mais parede por litro. O segundo é o tempo: motor devagar segura o gás quente por mais tempo. O terceiro, fraco, é a carga. No 1.6, as paredes levam 40% a 40 km/h, 29% a 100 e 25% a 140 [C]. Esse calor vai para a água, o óleo e o radiador.

### Escapamento: de 18% a 30% rodando

É o que sobra da conta. O gás sai ainda quente e com pressão, porque o pistão não tem curso para expandir até o fim. Motor rápido dá menos tempo para as paredes, e o calor que elas não pegam sai por aqui: em velocidade constante, a soma dos dois fica entre 54% e 60% em todos os motores do modelo [C]. No 1.6 a 100 km/h o gás sai a cerca de 650 °C. O turbo vive desse calor, e o motor Atkinson, dos híbridos, expande mais para deixar menos dele fugir.

### Não queimou: 2%, ou 18% a 35% com o pé no fundo

Um pouco sempre se esconde nos cantos do cilindro. O salto vem da **mistura rica**. λ é o ar que entrou dividido pelo ar necessário para queimar tudo:

```
não queimou = 0.02 + 1.34·(1 - λ)            // sai como monóxido de carbono e hidrogênio
```

Com o pé no fundo, os motores injetam combustível a mais para ganhar um pouco de força e esfriar o escapamento. Os aspirados medidos vão a λ de 0,86 a 0,91, e o Honda turbo, a 0,65 [M]. Na potência máxima, o 1.0 turbo do modelo deixa 35% da energia sair sem terminar de queimar [C]. É a perda mais fácil de evitar, e o site ainda não a mostra.

### Bombeio: o canudo na entrada de ar

O motor a gasolina controla a força fechando a entrada de ar. Com o pé leve, o pistão puxa contra o vácuo, como quem bebe por um canudo fino.

```
coletor = (ar usado ÷ máximo)^β                                                // em atm
bombeio = (1 - coletor)·pressão de fora + contrapressão do escapamento + passagem pelas válvulas
```

β diz quanto da força é controlada só pela borboleta. Medi de 0,70 a 0,76 nos dois turbos e de 0,45 a 0,50 nos aspirados com comando de válvulas variável [C de M]: eles fecham a válvula cedo ou tarde em vez de estrangular o ar. O 1.6 do site usa 0,76, de motor simples [S].

### Atrito: cobra por volta, e não por quilômetro

Uso o modelo do MIT, que soma cada peça a partir das medidas do motor ([Patton e colegas, 1989](https://doi.org/10.4271/890836), atualizado por [Sandoval, 2002](https://dspace.mit.edu/handle/1721.1/80657)). Sem nenhum ajuste, ele erra de 5% a 9% no Honda até 3.500 rpm. O Toyota, mais moderno, tem só 0,68 do previsto, e por isso existe o controle de atrito do projeto. No 1.6, com óleo a 90 °C [C]:

| rpm | Pistões e anéis | Virabrequim e bielas | Comando de válvulas | Bombas de óleo e água | Total |
|---|---|---|---|---|---|
| 1.000 | 0,34 | 0,06 | 0,12 | 0,11 | 0,63 bar |
| 2.000 | 0,41 | 0,09 | 0,12 | 0,15 | 0,78 bar |
| 4.000 | 0,57 | 0,19 | 0,15 | 0,23 | 1,14 bar |
| 6.000 | 0,75 | 0,32 | 0,17 | 0,30 | 1,54 bar |

Metade está nos pistões. O filme de óleo faz o atrito crescer com a raiz da viscosidade, e óleo frio é muito mais grosso. A 2.000 rpm: 0,78 bar a 90 °C, 0,93 a 60, 1,53 a 20 e 2,43 a 0 °C [C].

Atrito e bombeio juntos explicam por que **marcha longa economiza**. O mesmo 1.6 a 60 km/h [C]:

| Marcha | rpm | Motor cheio | Atrito | Bombeio | Consumo |
|---|---|---|---|---|---|
| 2ª | 4.191 | 22% | 16,0% | 11,2% | 13,1 km/L |
| 3ª | 2.812 | 23% | 12,4% | 10,0% | 19,6 km/L |
| 4ª | 2.122 | 26% | 10,0% | 8,6% | 24,2 km/L |
| 5ª | 1.698 | 31% | 8,4% | 7,2% | 27,4 km/L |

### Acessórios: cada watt de luz custa quase dois

Um Camry medido segundo a segundo gasta de 204 a 264 W de eletricidade rodando [M]. O alternador rende no máximo 55% ([Adamiec e colegas, 2018](https://doi.org/10.1088/1757-899X/421/2/022001)) [M], então 230 W custam 418 W ao motor. O ar-condicionado entra direto, com 1.500 W no site.

### Câmbio: um arrasto fixo e uma porcentagem

```
arrasto = D·(0.5 + rpm/4000)                  // N·m, existe sempre
T_motor = arrasto + T_pedido/(1 - x)
```

| Câmbio medido, com óleo quente [M] | D | x | Com óleo frio |
|---|---|---|---|
| GM automático de 6 | 7,3 N·m | 3,6% | 11,0 N·m a 37 °C |
| Toyota automático de 8 | 4,3 N·m | 3,4% | |
| Nissan CVT | 5,8 N·m | 7,2% | 6,8 N·m a 40 °C |

O manual segue com 2 N·m e 3%, da pesquisa anterior [M]. No CVT uso 4,6 N·m e 6,5%, um meio-termo entre a caixa medida e os três carros com CVT [C].

## Motor por motor

A 100 km/h, cada um com as marchas típicas dele, em % da energia [C]:

| Motor | rpm | Consumo | Ar e pneus | Câmbio e acessórios | Atrito | Bombeio | Paredes | Escapamento | Não queimou |
|---|---|---|---|---|---|---|---|---|---|
| 1.0 | 3.112 | 21,4 km/L | 30 | 4 | 6,7 | 3,1 | 28 | 26 | 2 |
| **1.6** | 2.829 | 19,3 km/L | 27 | 3 | 7,7 | 4,7 | 29 | 26 | 2 |
| 1.6 com etanol | 2.829 | 12,7 km/L | 27 | 3 | 7,8 | 5,0 | 28 | 26 | 2 |
| 2.0 | 2.603 | 18,7 km/L | 26 | 3 | 7,9 | 5,4 | 29 | 27 | 2 |
| 1.0 turbo | 2.546 | 22,2 km/L | 31 | 4 | 5,2 | 2,1 | 30 | 27 | 2 |
| 1.6 diesel | 1.981 | 24,8 km/L | 31 | 3 | 6,8 | 2,3 | 28 | 28 | 1 |

Com as marchas do 1.6 em todos, o 1.0 faria 22,2, o 2.0 faria 17,9, o 1.0 turbo 21,4 e o diesel 21,1 km/L. Boa parte da fama do turbo e do diesel é da marcha longa que o torque deles permite. Por isso o controle de marchas longas ou curtas continua separado.

**1.0, 1.6 e 2.0.** A física é a mesma, e o rendimento no cilindro também. O motor grande gasta mais porque varre mais volume por volta: paga mais atrito e trabalha mais vazio, o que aumenta o bombeio. O pequeno perde na hora de acelerar.

**1.0 turbo.** O gás do escapamento gira uma turbina que empurra até o dobro de ar para dentro. Com o pé leve ele é um 1.0 comum. Com o pé fundo aparecem três custos. O primeiro é a **detonação**: ar comprimido demais explode sozinho, e a central atrasa a faísca. O segundo é a mistura rica. O terceiro é a espera: a 1.500 rpm, um motor turbo da Honda leva 1,5 s para encher ([Honda](https://global.honda/en/technical-review/PDF/021-2/21-2_159e.pdf)) [M]. Na altitude ele se defende melhor: a 2.600 m, o 0 a 100 km/h do 1.6 piora 34%, e o do turbo, 24% [C].

```
limite     = (13.5 - 1.6·(compressão - 10.35) + 0.4·(octanas - 96))·(rpm/2000)^0.6     // bar de trabalho no cilindro
eficiência -= 0.01·(trabalho - limite)                                                 // só acima do limite
```

**1.6 diesel.** Comprime só ar, a 16 : 1, até ele acender o combustível sozinho. A força vem da quantidade injetada, sem borboleta, então quase não há bombeio de vácuo. Sobra ar (λ de 1,3 a 4 no BMW [M]), o gás sai mais frio e tudo queima. O atrito é maior, porque as peças aguentam mais pressão. Em um diesel de 1,56 L, a bancada achou de 26% a 38% no eixo, de 15% a 36% no escapamento e de 17% a 26% na água ([Payri e colegas, 2015](https://doi.org/10.1016/j.applthermaleng.2015.06.005)) [M].

**Etanol.** É o mesmo motor. O litro leva 20 MJ em vez de 31, e por isso o consumo em km/L cai 34% contra a gasolina de 10% de etanol. Contra a gasolina de teste brasileira, o carro anda 0,68 da distância no modelo, e 0,685 em 226 carros do Inmetro. Ele esfria o ar que entra, aceita mais compressão e rende 2,5% melhor. O modelo aceita qualquer mistura de 0 a 100%.

**Atkinson, o motor dos híbridos.** Expande mais do que comprime e usa as válvulas para controlar a força (β de 0,48). Chega a 40% no eixo, com menos torque em baixa rotação, que o motor elétrico cobre.

**Taxa de compressão.** De 10 para 13 o motor ganha 4,6%, dois terços disso até 11,5 ([Smith, Heywood e Cheng, 2014](https://doi.org/10.4271/2014-01-2599), só o resumo) [M].

## O que muda com o tempo

O maior erro conhecido do site era o manual na cidade: 20 km/L no modelo e 15,4 no Nissan Versa de verdade. Agora dá para ver de onde vinha cada pedaço [C]:

| O que entra na conta | Versa manual na cidade |
|---|---|
| Sempre na melhor marcha e quente, como hoje | 19,7 km/L |
| + troca de marcha a 3.000 rpm | 17,2 |
| + o próprio motor precisa ser acelerado | 16,9 |
| + 6% a mais enquanto a velocidade sobe, medido no Camry | 16,3 |
| + partida a frio, como no teste oficial | **15,5** |
| Medido | **15,4** |

A regra de 3.000 rpm foi escolhida porque acerta três manuais de 5 marchas. A tabela oficial de trocas da EPA manda subir a 24, 40, 64 e 72 km/h e daria 17,1.

**Partida a frio.** Em 592 testes da EPA com motores de 1,0 a 2,5 L, os primeiros 505 s com motor frio gastam 13,4% mais. A −7 °C, 34,9% mais, em 81 testes [M]. O modelo dá 13,5% e 28,7%. Ele guarda duas temperaturas: água com metal e óleo com cárter. O calor das paredes e do atrito esquenta as duas. No Camry, a água chega a 74 °C em cinco minutos, e o óleo, a 48; quinze minutos depois da partida o óleo ainda está a 72 °C [M]. É isso que faz a viagem curta sair cara.

**Parado.** O 1.6 gasta 0,53 L/h: metade foge pelas paredes e o resto paga bombeio, atrito e alternador. O 2.0 do modelo gasta 0,62, e o medido é 0,61 ([Departamento de Energia dos EUA](https://www.energy.gov/node/1017831)).

**Sem o pé.** Um segundo depois de soltar o acelerador, os injetores fecham, e o gasto vai a zero até o motor chegar perto da marcha lenta [M]. O motor então freia o carro: 21 N·m no 1.6 a 3.000 rpm, cerca de 20% mais que no site hoje. O modelo segue o Honda e o Toyota medidos com erro de até 5% até 4.000 rpm.

**Arrancando.** Em primeira marcha, o motor que gira junto pesa como mais 279 kg no carro [C de S]. De 0 a 100 km/h, com 1,2 s sem força em cada troca do manual, o modelo dá 13,1 s no 1.6, 13,0 no turbo, 11,4 no diesel, 10,9 no 2.0 e 9,8 no elétrico. O 1.6 automático faz 10,9 [C].

## O elétrico perde pouco, e em outros lugares

Uma marcha só e quatro perdas no motor e no inversor. Os coeficientes vêm do motor do Nissan Leaf medido em bancada ([Oak Ridge, 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf)) [C de M]:

```
ferro e mancais = 0.979·ω + 0.00182·ω²                        // W; magnetiza e desmagnetiza a cada volta, com ou sem força
cobre           = 0.0759·T²·(1 + 0.0039·(temperatura - 80))   // o R·I² da física: o torque cresce com a corrente
inversor        = 10.8·|T|                                    // liga e desliga milhares de vezes por segundo
engrenagem      = (1 N·m + 0.9% do torque)·ω
células         = 0.022·potência²/capacidade, × 1.9 a 0 °C    // outro R·I²; bateria pequena ou fria esquenta mais
tomada          = bateria ÷ 0.86                              // carregador e recarga
```

De cada 100 partes na tomada, no mesmo carro com 1.500 kg [C]:

| Destino | Cidade | Estrada | 100 km/h |
|---|---|---|---|
| Ar e pneus | 51 | 65 | 69 |
| Freio de pastilha | 2 | 0 | 0 |
| Carregador | 14 | 14 | 14 |
| Ferro e mancais | 9 | 10 | 9 |
| Engrenagem, inversor e cobre | 16 | 8 | 6 |
| Acessórios e células | 7 | 3 | 2 |
| **Consumo** | **127 Wh/km** | **150 Wh/km** | **183 Wh/km** |

Na freada, o motor vira gerador. No Leaf simulado isso corta 32% do gasto na cidade. O inimigo é o conforto: 2.000 W de aquecedor somam 58% na cidade e 20% na estrada, porque cobram por hora, e não por quilômetro. O Leaf medido foi de 125 para 229 Wh/km na cidade a −7 °C ([Idaho, 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)) [M]; o modelo chega lá com perto de 2,7 kW de aquecedor. A conta começa na tomada e deixa a usina de fora.

## O híbrido escolhe quando usar o motor

Ele tem os mesmos ralos. A diferença é a regra: o motor a gasolina só liga quando a roda pede mais que 13 kW ou a bateria está baixa, e nunca trabalha com menos de 12 kW. O que sobra carrega a bateria. No modelo, ele fica ligado 19% do tempo na cidade e rende 38% no eixo. O 1.6 comum fica ligado o ciclo inteiro e rende 22%, porque passa quase todo o tempo vazio.

Energia por quilômetro, no mesmo trajeto [C]:

| MJ/km | Cidade, partida a frio | Estrada |
|---|---|---|
| 1.0 | 1,82 | 1,27 |
| 1.6 | 2,18 | 1,42 |
| 2.0 | 2,32 | 1,47 |
| 1.0 turbo | 1,75 | 1,25 |
| 1.6 diesel | 1,90 | 1,25 |
| Híbrido pleno (1.380 kg, já quente) | 1,00 | 1,11 |
| Elétrico (1.500 kg, da tomada) | 0,46 | 0,54 |

Ar e pneus pedem perto de 0,23 MJ/km na cidade em todos eles. O resto é perda.

## Quanto dá para confiar

Dez carros da lista de testes da EPA de 2022 ([cópia no FASTSim](https://pypi.org/project/fastsim/2.1.2/)), em km/L [C contra M]:

| Carro | Estrada: modelo / medido | Cidade: modelo / medido |
|---|---|---|
| Nissan Versa 1.6, manual | 22,1 / 22,2 | 15,5 / 15,4 |
| Nissan Versa 1.6, CVT | 25,0 / 24,9 | 18,0 / 17,9 |
| Mitsubishi Mirage 1.2, manual | 26,1 / 25,8 | 19,2 / 19,1 |
| Chevrolet Spark 1.4, manual | 24,0 / 23,6 | 17,2 / 16,4 |
| Honda Civic 2.0, manual | 22,3 / 22,3 | 13,7 / 14,4 |
| Honda Civic 2.0, CVT | 25,1 / 25,3 | 17,2 / 17,6 |
| Honda Civic 1.5 turbo, manual | 22,8 / 23,9 | 14,9 / 15,2 |
| Honda Civic 1.5 turbo, CVT | 24,6 / 26,4 | 17,3 / 18,7 |
| Volkswagen Jetta 1.5 turbo, manual | 25,6 / 26,7 | 15,7 / 16,1 |
| Volkswagen Jetta 1.5 turbo, automático de 8 | 25,6 / 26,3 | 16,9 / 17,3 |

- **Bancada.** Em 999 pontos de seis motores, com um número ajustado em cada um, o erro típico do combustível vai de 1,8% (Honda) a 4,6% (Toyota).
- **Elétrico.** Leaf: 128 Wh/km na cidade e 151 na estrada, contra 125 e 150 medidos. Em oito velocidades constantes, erro médio de 3,7%.
- **Híbrido.** Corolla: 36,0 km/L na cidade e 32,7 na estrada, contra 34,5 e 32,4.

**Estes testes não são todos independentes.** O rendimento de base (0,418), a troca a 3.000 rpm e a perda do CVT foram escolhidos olhando parte desses carros. A geometria dos motores, o atrito, o bombeio, a partida a frio e a força de resistência de cada carro vieram de fora.

**Onde ele erra mais:**
- Os turbos saem de 2% a 8% gastões demais. Em carga cheia com mistura rica, contra os pontos do Honda, o erro típico é de 5%.
- Na cidade, o modelo gasta 12% menos que um Camry medido segundo a segundo. Metade da diferença aparece com o carro parado ou freando.
- A −7 °C ele subestima o custo da partida fria: 29% contra 35%.
- A temperatura do escapamento fica de 60 a 130 °C baixa com o pé no fundo.
- O diesel 1.6 é um BMW 3.0 reduzido, acertado pelo rendimento máximo do 1.56 de Payri [S]. Não achei carro a diesel pequeno para conferir.
- Bateria abaixo de 23 °C é extrapolação. A inércia do motor e a dupla embreagem são estimativa.

## Os parâmetros

São 51 controles, todos já ligados no modelo, e mais um grupo de constantes internas. O efeito é a mudança no consumo quando só aquele parâmetro vai do primeiro ao segundo valor da faixa, contra o carro do site. Níveis: **A**, sempre à vista; **B**, no laboratório do motor, para quem abrir; **C**, interno, com fonte e teste.

### Motores a combustão

| Parâmetro | No código | Padrão (1.6) | Faixa testada | Cidade | Estrada | Nível |
|---|---|---|---|---|---|---|
| Motor | `ENGINES` | 1.6 | 5 tipos, em energia | −20% a +6% | −12% a +4% | A |
| Combustível | `FUELS`, `blend()` | 10% de etanol | 0 a 30% de etanol | −3 / +8% | −3 / +8% | A |
| Câmbio | `GEARBOXES` | manual | 4 tipos | | | A |
| Marchas longas ou curtas | multiplica `ratios` | 1 | 0,75 a 1,2 | −3 / +1% | −9 / +9% | A |
| Rotação de troca | do motorista | 3.000 rpm | 2.000 a 4.500 | −10 / +23% | 0 | A |
| Temperatura do dia, com partida a frio | `day.celsius`, `coldStart()` | 20 °C | 40 a −5 °C | −4 / +8% | −2 / +4% | A |
| Cilindrada | `bore`, `stroke`, `cylinders` | 1,6 L | 1,0 a 2,0 L | −16 / +11% | −11 / +8% | B |
| Eletricidade dos acessórios | `extra` | 230 W | 100 a 900 W | −3 / +13% | −2 / +8% | B |
| Arrasto do câmbio | `drag` | 2 N·m | 1,5 a 7,3 | −1 / +12% | −1 / +9% | B |
| Eficiência de base do cilindro | `efficiency` | 41,8% | 43 a 38% | −3 / +9% | −3 / +10% | B |
| Atrito do projeto | `rubbing` | 0,95 | 0,7 a 1,3 | −5 / +7% | −4 / +5% | B |
| Calor pelas paredes | `wallHeat` | 32% | 27 a 37% | −3 / +3% | −3 / +4% | B |
| Taxa de compressão | `compression` | 10,5 | 13 a 9 | −2 / +4% | −2 / +4% | B |
| Óleo do motor | `OILS` | 5W-30 | 0W-20 a 20W-50 | −1 / +4% | −1 / +2% | B |
| Controle pela borboleta | `throttling` | 76% | 45 a 100% | −3 / +2% | −3 / +2% | B |
| Motor apaga no semáforo | não chamar `runEngine` parado | não | sim ou não | −4% | 0 | B |
| Perda do câmbio com a força | `share` | 3% | 1,5 a 6% | −1 / +2% | −1 / +2% | B |
| Peso do volante | `inertia` | 0,13 kg·m² | 0,06 a 0,25 | −1 / +2% | 0 | B |
| Rendimento do alternador | dentro de `extra` | 55% | 75 a 45% | −1 / +1% | −1 / +1% | B |
| Marcha lenta | `idle` | 750 rpm | 600 a 950 | −1 / +1% | 0 | B |
| Água e óleo agora | `heat.coolant`, `heat.oil` | 90 °C | −10 a 105 | só ao dirigir | | B |
| Pressão do turbo, atraso | `fill`, `torque`, `lag` | do motor | 1 a 2,6 vezes o ar | muda força, não consumo | | B |
| Mistura com o pé no fundo | `richest`, `richFrom` | λ 0,88 a partir de 90% | 0,65 a 1 | 0 | 0 | B |
| Octanagem | `fuel.octane` | 95 RON | 102 a 91 | 0 | 0 | B |
| Curso ÷ diâmetro, abertura das válvulas, cilindros, contrapressão | `stroke`, `lift`, `cylinders`, `backPressure` | do motor | | até 1% | até 1% | B |
| Ar por rotação, rotação máxima | `fill`, `redline` | tabela do motor | | muda força | | C |
| Detonação, queima lenta, calor e massa do motor | `knockFrom`, `knockSlope`, `metal`, `sump` | | | | | C |
| Corte de injeção, 6% nas arrancadas, pausa de troca | `FUEL_CUT`, `SPEEDING_UP`, `gap` | 1 s; 6%; 1,2 s | | | | C |

O site já tem massa, forma do carro, vento, pneus, subida, altitude e ar-condicionado. Eles continuam entre os que mais mexem: 2.000 W de ar-condicionado somam 21% na cidade, e 20 km/h de vento contra somam 18% na estrada.

### Elétrico

| Parâmetro | No código | Padrão | Faixa testada | Cidade | Estrada | Nível |
|---|---|---|---|---|---|---|
| Aquecedor ou ar-condicionado | `aux` | 0 | até 2.000 W | +58% | +20% | A |
| Freada que recupera | `limit` | 40 kW | 80 a 0 kW | 0 / +43% | 0 / +8% | A |
| Rendimento do carregador | `charger` | 86% | 94 a 80% | −9 / +8% | −9 / +8% | B |
| Luzes, som e computadores | `aux` | 250 W | 150 a 800 W | −3 / +16% | −1 / +6% | B |
| Relação única | `ratio` | 7,94 | 6,5 a 11 | −1 / +6% | −4 / +9% | B |
| Ferro e mancais | `iron` | Leaf | 0,6 a 1,35 vez | −4 / +4% | −5 / +4% | B |
| Inversor | `inverter` | Leaf | 0,46 a 1,2 vez | −4 / +2% | −1 / 0% | B |
| Temperatura da bateria | `celsius` | 23 °C | até −10 °C | +2% | +1% | B |
| Temperatura do cobre, capacidade | `winding`, `kWh` | 80 °C, 40 kWh | | até 1% | até 1% | B |
| Potência e torque | `motorLike()` | 80 kW, 280 N·m | 30 a 250 kW | | | B |

### O que parece importar e quase não importa

- **Gasolina de alta octanagem** não muda o consumo de um 1.6 comum: ele não chega perto da detonação em velocidade constante.
- **Número de cilindros**: de 3 a 6, com a mesma cilindrada, menos de 0,5%.
- **Filtro de ar sujo** pode tirar força, mas não gasta mais em carro moderno. **Carro velho** bem cuidado perde muito pouco em 10 ou 15 anos ([Departamento de Energia dos EUA](https://fueleconomy.gov/feg/myths.shtml)) [P]. Para o jogo, um motor cansado pode ser `rubbing` 15% maior, cerca de 3% a mais na cidade [C de S].

### Fora do modelo, por enquanto

Desligamento de cilindros, recirculação de gás de escape, conversor de torque patinando parado em D, embreagem patinando, regeneração do filtro do diesel e ar-condicionado que varia com o clima. Nenhum trava a próxima etapa.

## Parecer

**Vale trocar o motor do site por este.** O ganho em km/L é pequeno: com as mesmas regras de direção, a fórmula atual erra 3,2% na estrada e 3,9% na cidade, e a nova, 2,3% e 2,9%. O que se ganha é poder mostrar cada perda separada e deixar a pessoa mexer em cada peça. A fórmula atual acerta o total com a divisão errada: a 100 km/h ela dá 0,8 kW de bombeio onde o 1.6 gasta 2,1. O custo é baixo, porque o arquivo está pronto, com 22 testes, e continua leve para as 12 contas por segundo da página.

**Três caminhos.**
1. *Este modelo, perda por perda.* Recomendo: cada linha tem uma medição para conferir.
2. *Simular a pressão dentro do cilindro grau a grau.* Mais parâmetros e mais cara de realidade, mas sem dado público para conferir e pesado para a página.
3. *Mapas de eficiência prontos.* Exatos para os motores medidos e mudos para todo o resto: não dá para mexer em nada dentro deles.

**Onde discordo do pedido.** Mais parâmetros não deixam a simulação mais real; deixam mais coisas para explorar. Dos 29 que varri no 1.6, 12 mudam o consumo em menos de 5% na cidade. Eu poria seis à vista e o resto em um painel que se abre.

**Riscos.** Trocar o motor muda km/L, arrancada, missões e textos de uma vez. Por isso a etapa 3 vira duas: primeiro o motor novo com as missões refeitas, depois o raio-X e o painel de parâmetros. Ensaiei a troca em uma cópia do site, só com o 1.6 novo: sete missões continuam possíveis no cálculo, e a de 30 km/L a 80 km/h passou para 29.

## O que isto corrige na pesquisa anterior

| Em `motores-e-cambios.md` | Agora |
|---|---|
| Atrito e bombeio em uma fórmula só, `s·(…)` | Atrito por peça, com óleo e temperatura; bombeio pela pressão no coletor. A 100 km/h: 3,5 e 2,1 kW, em vez de 3,7 e 0,8 |
| Enriquecimento de 0,8 por unidade de carga | λ de 0,88 nos aspirados e 0,75 no turbo, com a perda que isso causa |
| Partida a frio: `1 + 0.29·exp(-t/300)` | Água e óleo esquentam de verdade; serve para qualquer clima |
| Automático: D de 6 N·m, 4% | 7,3 N·m e 3,6%, medidos na caixa inteira |
| CVT: 7 N·m, 5% | 4,6 N·m e 6,5% |
| Freio motor 10% mais forte | 20% mais forte, calculado pelo próprio atrito |
| Diesel 1.6: 300 N·m, pico de 41% | 270 N·m, pico de 38% |
| "A rotação exata usada no teste continua desconhecida" | A EPA publica a tabela: de 2.700 a 3.200 rpm no Versa |
| 1.6: 140 N·m e 70 kW | 152 N·m e 86 kW, calculados pelo ar que entra |
| Torque por tabela de rotação | Sai do ar que entra: altitude, calor e etanol mudam a força sem regra extra |

## Cobertura e fontes

Os dados de bancada e dos carros foram lidos direto das planilhas. Os artigos vieram pela leitura de uma ferramenta que resume o texto completo, então confira na fonte um número exato antes de reutilizar. Smith, Heywood e Cheng, 2014, foi lido só pelo resumo, porque o texto é pago.

- EPA: [motores e câmbios em bancada](https://www.epa.gov/vehicle-and-fuel-emissions-testing/benchmarking-advanced-low-emission-light-duty-vehicle-technology) e [ciclos e tabelas de troca](https://www.epa.gov/vehicle-and-fuel-emissions-testing/dynamometer-drive-schedules).
- Balanço de energia do carro inteiro, para comparar ordens de grandeza: [combustão](https://www.energy.gov/node/1088418) e [híbrido](https://www.energy.gov/node/1120803), Departamento de Energia dos EUA.
- Atrito a frio em quatro motores diesel: [Shayler e colegas, 2005](https://doi.org/10.4271/2005-01-1654) (só o resumo). Partida a frio em frota: [Taylor e Stewart, 2001](https://doi.org/10.4271/2001-01-0221) (só o resumo), que mediu 20% a 24 °C em carros mais antigos.
- Razão entre etanol e gasolina: tabela do Inmetro de 2026, já citada em `motores-e-cambios.md`.
