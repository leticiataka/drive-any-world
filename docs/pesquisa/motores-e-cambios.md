# Uma conta só move todos os carros

**Todos os motores e câmbios da lista cabem na conta que o site já faz: força na roda, perda do câmbio, perda do motor e energia por quilômetro.** Cada tipo troca uma ou duas peças dela, e com poucos parâmetros o resultado chega perto de carros medidos em laboratório: 22,1 km/L contra 22,2 em um 1.6 manual na estrada, 128 Wh/km contra 125 em um elétrico na cidade e doze testes de quatro híbridos com erro rms de 3,8%. Recomendo incluir primeiro os motores 1.0, 1.0 turbo e diesel, o etanol e os câmbios automático, CVT e de dupla embreagem; depois o elétrico; por último os híbridos pleno, leve e plug-in. O elétrico e o híbrido pleno têm efeito grande: no mesmo carro, o elétrico gasta de 64% a 74% menos energia que o 1.6, e o híbrido, 39% menos na cidade e 21% na estrada; carros reais confirmam os dois, embora o ganho medido do híbrido na estrada varie de 3% a 25%. Turbo, diesel e câmbio também economizam no modelo, mais pela marcha longa do que pelo tipo, e os pares reais não confirmam um ganho fixo (para o diesel nem há par medido); eles entram pela lição de torque, rotação e arrancada, sem ranking de consumo. Os pontos mais fracos são o manual na cidade, em que o modelo é otimista, o diesel e a dupla embreagem, quase sem medições de perda, e a energia por litro de gasolina e etanol, em que as fontes discordam. No dia a dia, vidro, ar-condicionado e carga no teto têm faixa medida, andar atrás de caminhão tem medições que não batem entre si, e as notas não trazem consumo medido em chuva, neve, areia ou altitude.

**Como ler os números.** Cada valor leva uma etiqueta. **[M]** foi medido em laboratório, pista ou teste independente. **[P]** foi publicado por fabricante, regulador, norma ou biblioteca de modelos, sem medição independente nas notas. **[C]** foi calculado a partir dessas fontes. **[S]** é suposição, para ajustar. As notas de pesquisa estão em `docs/pesquisa/notas/`. Antes de escrever, rodei de novo as equações delas com os ciclos e as tabelas originais: os resultados conferem, e o texto marca **Correção** onde algo precisa mudar. Contas que não estavam nas notas aparecem como "calculei" ou "refiz". "Cidade" e "estrada" são os ciclos de teste americanos UDDS (média de 31,5 km/h, com paradas) e HWFET (média de 77,7 km/h, quase sem parar). Nos blocos de código o separador decimal é o ponto.

## Cada tipo troca uma peça da mesma conta

### A 100 km/h, 27 de cada 100 gotas empurram o carro

O site já soma as forças. Falta separar quem cobra pedágio entre o combustível e a roda:

```
F_roda  = 0.5*rho*CdA*v² + Crr*m*g + m*g*sen(θ) + 1.05*m*a     // 1.05: as peças girando também precisam acelerar
P_motor = F_roda*v + perda do câmbio
P_comb  = (P_motor + P_atrito + P_bombeio + P_acessórios) / η
litros por metro = P_comb / energia_do_litro / v
```

Atrito e bombeio aparecem como pressão vezes volume varrido por segundo, o mesmo p·dV da termodinâmica. O atrito cobra a cada volta do motor, e não a cada quilômetro. O bombeio é o esforço de puxar ar por uma passagem quase fechada, e some quando o motor trabalha cheio:

```
Vs        = cilindrada*rpm/120                     // m³/s: em 4 tempos, cada cilindro enche uma vez a cada duas voltas
P_atrito  = s*(0.97 + 0.15*k + 0.05*k²)*1e5*Vs     // k = rpm/1000
P_bombeio = s*0.6e5*(1 - carga)*Vs                 // carga: quanto o motor está cheio, de 0 a 1
η         = η_ind*(1 - 0.25*exp(-carga/0.12))*(1 - 0.8*max(0, carga - 0.85))
```

η_ind é a parte do calor que vira trabalho dentro do cilindro no melhor caso. O primeiro parêntese desconta o calor que foge pelas paredes quando o motor quase não trabalha; o segundo, o combustível extra injetado perto do limite. No 1.6 do site, η_ind = 0,407 e s = 0,55 [C, ajustados a um carro medido]. A conta inteira a 100 km/h, refeita com o código atual [C]:

| Passo | Conta | Resultado |
|---|---|---|
| Ar | 0,5 · 1,2 · 0,66 · 27,8² | 306 N |
| Pneus | 0,010 · 1.300 · 9,81 | 128 N |
| Potência na roda | 433 N · 27,8 m/s | 12,0 kW |
| Antes do câmbio, que entrega 92% | 12,0 / 0,92 | 13,1 kW |
| Atrito do motor a 2.829 rpm | 0,99 bar · 37,7 L/s | 3,7 kW |
| Bombeio, motor a 33% da carga | 0,22 bar · 37,7 L/s | 0,8 kW |
| Acessórios | valor fixo | 0,5 kW |
| Combustível | 18,1 kW / 0,40 | 45,3 kW |
| Consumo, gasolina de 31 MJ/L | 45,3 kW / 31 MJ/L / 27,8 m/s | 5,3 L/100 km, ou 19,0 km/L |

De cada 100 gotas, 60 viram calor, 8 ficam no atrito do motor, 2 no bombeio, 1 nos acessórios, 2 no câmbio e **27 empurram o carro** [C]. Todo motor e todo câmbio deste relatório é uma tentativa de mexer em um desses números.

### Treze versões do mesmo carro, comparadas com pares reais

As notas comparam os tipos com três gasolinas (29, 31 e 32,05 MJ/L) e dois motores de referência. Refiz tudo em um carro só e na mesma unidade, energia por quilômetro na bomba ou na tomada, e pus ao lado o que mostram carros reais vendidos nas duas versões. Os percentuais são a diferença de energia contra o 1.6 manual, salvo onde indicado.

| Versão | Peça que muda | Modelo, cidade / estrada [C] | Pares reais | Entra? |
|---|---|---|---|---|
| 1.6 aspirado, manual | referência | 1,70 / 1,42 MJ/km | – | já está |
| 1.0 aspirado | cilindrada menor, marchas mais curtas | −11% / 0% | 1.0 contra 1.3: −2% e −3% [P] | sim |
| 2.0 aspirado | cilindrada maior, marchas mais longas | +8% / −3% | nenhum | opcional |
| 1.0 turbo | pressão máxima de 11,8 para 20,7 bar | −10% / −12% | turbo contra aspirado do mesmo modelo, sete pares: −5% a +9% [P] | sim, sem prometer economia |
| Diesel 1.6 | sem bombeio, mais atrito, litro mais denso | −9% / −16% | só simulação de sedã médio: cerca de −14% a 72 km/h e −2% a 121 [P] | sim, com aviso |
| Etanol no 1.6 | litro de 29 MJ passa a 20 MJ | −2% / −2%; em km/L, −29% | 226 versões flex, com a gasolina de teste: −31% em km/L [P] | sim, como combustível |
| Automático de 6 marchas | perda maior, marchas longas | −2% / −8% | Brasil: +4% a +15% [P]; EUA: +1% [M] | sim |
| CVT | relação livre, perda maior | +5% / −6% | Brasil: −1% a +5% [P]; EUA: −6% [M] | sim |
| Dupla embreagem | marchas longas, troca sem pausa | −7% / −9% | Brasil: +1% a +3% [P]; EUA: −3% [M] | sim, por último entre os câmbios |
| Híbrido leve 12 V | motor apaga parado, 3 kW na freada | −7% / 0% | quatro pares: −4% a −8% / −1% a +3% [P] | sim, como contraste |
| Híbrido pleno | motor liga e desliga, bateria pequena | −39% / −21% | EUA: −33% a −49% / −3% a −25% [M]; Brasil: −30% a −34% / −4% a −7% [P] | sim |
| Plug-in | elétrico com carga, híbrido sem ela | os dois modos | ver a seção dos híbridos | sim, em dois modos separados |
| Elétrico | perda elétrica, potência negativa na freada | −74% / −64% | Kwid a gasolina e Kwid elétrico: −75% / −61% [P] | sim |

O carro tem 1.300 kg, CdA de 0,66 m², Crr de 0,010, motor quente e gasolina de 29,0 MJ/L. São suposições o peso do híbrido (1.380 kg, das notas) e do elétrico (1.500 kg, minha) e as relações de marcha, esticadas ou encurtadas conforme o torque [S]. Os pares do Brasil usam a tabela de 2026 ([Inmetro](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)); os dos EUA, a lista de testes de 2022 ([EPA](https://pypi.org/project/fastsim/2.1.2/)) e a mediana da base histórica ([EPA, até 2020](https://raw.githubusercontent.com/rfordatascience/tidytuesday/master/data/2019/2019-10-15/big_epa_cars.csv)), em que a dupla embreagem vem somada aos automatizados; a simulação do diesel é de 2016 ([Transportation Energy Data Book](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf)). Nos pares, a etiqueta indica a origem dos dados, e os percentuais são contas sobre eles.

Elétrico e híbrido pleno passam muito do erro do modelo, e os pares reais confirmam os dois na cidade. Na estrada, o ganho medido do híbrido varia bem mais, de 3% a 25%. No turbo, no automático e na dupla embreagem, modelo e realidade se separam, e a causa mais provável é a referência: o 1.6 do site tem marchas curtas e gira a 2.829 rpm a 100 km/h, então qualquer versão com marcha mais longa ganha dele. Por isso recomendo **um controle a mais, "marchas curtas ou longas"**, separado do tipo de motor e de câmbio. Sem ele, o site vai creditar ao turbo ou ao automático uma economia que é da rotação baixa.

### O que fica de fora por enquanto

O câmbio automatizado usa a mesma conta do manual, e as notas não acharam nenhum par medido. O automático de 8 marchas só muda as relações. O motor Atkinson comprime pouco e expande muito: tira de 6% a 10% mais trabalho de cada litro [C de M] ([EPA, 2019](https://www.epa.gov/sites/default/files/2020-08/documents/sae-2019-01-0249.pdf)) e, na versão para híbridos, perde força, que o motor elétrico cobre. Ele entra dentro do híbrido e dispensa botão próprio. Os três arranjos de híbrido pleno empatam dentro do erro (82, 83 e 88 mL na avenida do site [C]): vale mostrá-los como três animações com um consumo só.

## Motores a combustão se separam mais pelo torque que pelo atrito

### A fórmula acompanha motores medidos em bancada

O motor a gasolina respira por um canudo. A borboleta, uma válvula na entrada de ar, dosa a potência estrangulando o fluxo; com o pé leve ela quase fecha, e o pistão gasta esforço só para puxar ar. Somado ao atrito, que cobra a cada volta, isso dá a regra por trás de quase todo este relatório: **esse motor rende melhor girando devagar e trabalhando quase cheio**. A tabela compara a eficiência de motores medidos em bancada com a das predefinições das notas, todas a 2.000 rpm, salvo o pico.

| Motor medido | Com 2 bar | Com 4 bar | Pico | Predefinição: 2 bar / 4 bar / pico [C] |
|---|---|---|---|---|
| 2.0 de injeção indireta, 2013 [M] | 24,0% | 30,6% | 35,6% | 1.6: 25,0 / 32,0 / 37,8% |
| Mazda 2.0 de injeção direta, 2014 [M] | 26,0% | 33,5% | 37,0% | a mesma |
| Honda 1.5 turbo, 2016 [M] | 23,8% | 31,4% | 37,6% | 1.0 turbo: 23,9 / 30,7 / 37,4% |
| BMW 3.0 diesel, 2015 [M] | 26,7% | 33,1% | 41,8% | diesel 1.6: 26,0 / 33,1 / 41,0% |
| Toyota 2.5 Atkinson de híbrido, 2017 [P] | 27,7% | 34,8% | 40,9% | Atkinson 1.8: 27,3 / 35,0 / 41,1% |

Os mapas foram abertos e recalculados nas notas ([EPA](https://www.epa.gov/vehicle-and-fuel-emissions-testing/combining-data-complete-engine-alpha-maps)), e o do 2.0 foi lido de gráfico ([Argonne, 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)). "Bar" é a pressão média no pistão, ou seja, torque por litro de cilindrada: 1 bar vale 8 N·m por litro. No carro do site, 2 bar equivalem a uns 60 km/h constantes. Para o 1.6, a tabela é um teste independente, porque o ajuste usou um carro, e não esses motores: ele fica na faixa dos aspirados com 2 e com 4 bar e passa dela em 0,8 ponto no pico. As predefinições de turbo, diesel e Atkinson foram ajustadas a estes mesmos mapas, então a concordância delas era esperada.

Por litro, quase nada muda com o tamanho do motor. O que muda é o regime: em treze motores flex brasileiros, o rendimento médio na cidade foi de 29,5% nos 1.0 e de 26,5% nos 1.6 a 2.0 [C de M], porque o motor pequeno trabalha mais cheio ([Noce et al., 2018](https://www.open-access.bcu.ac.uk/6422/1/TRD_1889_edit_report.pdf)).

### Turbo e diesel ganham com a marcha longa

**Turbo.** O gás do escapamento, que iria fora, gira um ventilador que empurra mais ar para dentro do motor. Um 1.0 turbo da VW faz 165 N·m já a 1.750 rpm, contra 94 N·m a 3.000 rpm do 1.0 aspirado com gasolina [P] ([Ficha Completa](https://www.fichacompleta.com.br/carros/comparativo/polo-1-0-2022-vs-polo-1-0-2024-vs-polo-1-0-tsi-2024)). O atrito por litro é o mesmo, a eficiência de base cai de 4% a 5% [C], e o torque permite marchas mais longas. O limite aparece com o pé no fundo: a eficiência do Honda 1.5 turbo cai de 37,6% no melhor ponto para 19,4% na potência máxima, em boa parte porque injeta combustível extra para se resfriar [C de M] ([EPA](https://www.epa.gov/vehicle-and-fuel-emissions-testing/combining-data-complete-engine-alpha-maps)). Os modelos de turbo da Argonne quase não mostram essa queda até 4.000 rpm, o que deixa uma incerteza de uns 15% no consumo a plena carga [C].

**Diesel.** Sem vela e sem canudo, ele comprime o ar até esquentá-lo a ponto de acender o combustível, e controla a força pela quantidade injetada. O bombeio some, mas as peças pesadas aumentam o atrito em 40% (s = 0,77) [C]. Cada litro também carrega 21% mais energia que a gasolina brasileira [C de P], então parte da vantagem em km/L é do litro, e não do motor. Toda a base medida é um BMW de seis cilindros e 3,0 litros; o 1.6 é uma escala dele [S], e as notas estimam que um diesel pequeno renda de 1 a 3 pontos a menos [S].

Refiz os dois com as marchas do 1.6 para separar o motor da rotação. O diesel gastaria só 3% menos energia na estrada, em vez de 16%. O turbo, 8% em vez de 12%. O 1.0 aspirado faz o caminho inverso: ganharia 11% com as marchas do 1.6 e perde tudo com as marchas curtas de que precisa para andar [C]. A etiqueta brasileira reforça a cautela. Em sete modelos vendidos com os dois motores e o mesmo tipo de câmbio, o turbo vai de 5% a menos (Onix) a 9% a mais (HR-V), com mediana de +4% [C de P] ([Inmetro](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)). Os turbos desses pares costumam ser as versões mais potentes, o que pode explicar parte da diferença.

### O etanol muda o litro e quase não muda o motor

Um motor flex é um motor só: a central ajusta a quantidade injetada e o ponto da faísca à mistura que está no tanque. O que muda é o litro, que leva cerca de 20 MJ no etanol hidratado e 29 na gasolina da bomba [C de P]. Em 226 versões flex do Inmetro, a distância com etanol é **0,685 da distância com a gasolina de teste**, com desvio padrão de 0,009 [C de P] ([Inmetro](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)). **Correção:** esse é o valor de laboratório, o que o simulador deve reproduzir; na etiqueta, que já desconta o uso real, a razão é 0,70. Contra a gasolina da bomba, que tem mais etanol que a de teste, ela sobe para 0,71 [C]. A regra dos 70% continua valendo.

**Correção:** a gasolina com 32% de etanol vale desde 1º de agosto de 2026, por 180 dias [P] ([Resolução CNPE 9/2026](https://www.gov.br/mme/pt-br/assuntos/conselhos-e-comites/cnpe/resolucoes-do-cnpe/2026/resolucao-9-dou.pdf)), e não desde 14 de julho, data da aprovação. O prazo vence no fim de janeiro de 2027; em 2 de dezembro o governo ainda não tinha dito se prorroga, e sem ato novo a mistura volta a 30% ([Click Petróleo e Gás](https://clickpetroleoegas.com.br/gasolina-com-32-de-etanol-vence-no-fim-de-janeiro-e-governo-precisa-decidir-se-prorroga-a-mistura-ctl01/)). Para o site tanto faz: 29,0 MJ/L em um caso, 29,2 no outro [C].

As fontes discordam sobre a energia do litro. Para o etanol hidratado, a estatística oficial dá 21,34 MJ/L ([AEA, 2025](https://www.gov.br/mdic/pt-br/assuntos/sdic/setor-automotivo/Relatorio_Intensidade_de_carbono_AEA_2025_v15.12.25.pdf)) e a norma de ensaio, 20,09 ([cartilha da AEA](https://sites.usp.br/ldsv/wp-content/uploads/sites/1453/2024/09/AEA_CARTILHA-CALCULO-POCO-RODA.pdf)) [P]; a conta a partir do etanol puro dá 20,0 [C]. Conforme a escolha, o motor rende de 4% a menos a 3% a mais com etanol [C]. A razão de distância é o número sólido. Para reproduzi-la, use 20,0 MJ/L e η_ind vezes 1,025; no aspirado, torque vezes 1,07 e potência vezes 1,09; no turbo, só a potência, vezes 1,06 [C de P, de motores de um único fabricante].

### Valores para o código, com duas correções

| Motor | Litros | η_ind | s | Bombeio | Joelho / queda | Pressão máxima | Torque | Potência | rpm máxima |
|---|---|---|---|---|---|---|---|---|---|
| 1.0 aspirado | 1,0 | 0,407 | 0,55 | sim | 0,85 / 0,8 | 11,8 bar | 94 N·m | 57 kW | 6.500 |
| 1.6 aspirado | 1,6 | 0,407 | 0,55 | sim | 0,85 / 0,8 | 11,0 bar | 140 N·m | 70 kW | 6.000 |
| 2.0 aspirado | 2,0 | 0,407 | 0,55 | sim | 0,85 / 0,8 | 11,3 bar | 180 N·m | 108 kW | 6.400 |
| 1.0 turbo | 1,0 | 0,39 | 0,55 | até 11 bar | 0,75 / 0,8 | 20,7 bar | 165 N·m | 80 kW | 6.000 |
| Diesel 1.6 [S] | 1,6 | 0,43 | 0,77 | não | 0,80 / 0,2 | 23,6 bar | 300 N·m | 85 kW | 4.500 |

η_ind, s e joelho vêm de ajustes a um carro e a mapas medidos [C de M]; pressão, torque e potência, de mapas, fichas e tabelas [M e P], salvo os do 1.6, que são os do site [S]. Turbo e diesel pedem duas medidas de carga, porque a borboleta fica toda aberta perto de 11 bar e o motor segue até 20 ou 24:

```js
const bmep    = (potencia + acessorios) / Vs;                // pressão média pedida, em Pa
const aberta  = bmep / (11e5 * ar);                          // borboleta; ar = densidade relativa, 1 no nível do mar
const cheia   = Math.min(bmep / (motor.pMax * ar), 1.2);     // limite próprio de cada motor
const bombeio = motor.borboleta ? motor.s * 0.6e5 * (1 - Math.min(aberta, 1)) * Vs : 0;   // diesel: zero
const eta     = motor.ind * (1 - 0.25 * Math.exp(-aberta / 0.12))
                          * (1 - motor.queda * Math.max(0, cheia - motor.joelho));

// fração do torque de pico em:  1000  1500  2000  2500  3000  4000  5000  6000 rpm   [C de M]
const aspirado = [0.64, 0.77, 0.84, 0.91, 0.96, 0.98, 0.98, 0.91];
const turbo    = [0.54, 0.81, 0.99, 0.99, 0.99, 0.94, 0.92, 0.80];
const diesel   = [0.54, 0.95, 0.98, 0.99, 1.00, 0.77];       // 0.92 a 3500 rpm e 0.59 a 4500, onde acaba
```

**Correção na potência.** Com a curva medida de torque, o 1.6 passa de 70 para 80 kW, e o diesel chega a 101 kW a 3.500 rpm, e não aos 85 kW da tabela [C]. No 1.6 aceite o valor novo, mais perto dos 122 hp do carro de referência; no diesel, limite com `T = min(T_pico*forma(rpm), P_max/ω)`.

**Correção na arrancada.** O plano da próxima etapa atribui à curva real de torque a passagem de 11 para 13,4 s de 0 a 100 km/h. Refiz a conta: quem faz isso é a pausa de 1,2 s em cada troca de marcha, e a curva soma só 0,4 s [C].

Parado, um 2.0 a gasolina gasta 0,61 L/h [M] ([Departamento de Energia dos EUA](https://www.energy.gov/node/1017831)), e o 1.6 do site, 0,52 [C], dentro da faixa de 0,39 a 0,58 que sai de motores medidos, reduzidos a 1,6 litro. Engrenado e sem o pé no acelerador, acima de uns 1.000 rpm, o motor moderno corta o combustível [P]. O freio motor do site está uns 10% fraco [C de M]. Na partida a frio, multiplique o consumo por `1 + 0.29*exp(-t/300)`, com t em segundos: a forma da curva é suposição, mas ela reproduz os acréscimos de 14% nos primeiros 505 s e de 2% no resto do teste publicados [P] ([Argonne, 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)), e custa uns 70 mL por partida [C].

## No câmbio, a rotação pesa mais que a eficiência

### Quatro jeitos de trocar velocidade por força

**Manual.** Funciona como a bicicleta: relação curta para sair, longa para correr. A cada troca, nada empurra o carro por 1,0 a 1,3 s [P, simulado] ([Galvagno et al., 2011](https://iris.polito.it/bitstream/11583/2343444/2/2011%20MSSP%20amt_PORTO.pdf)). A perda é óleo agitado e dente contra dente.

**Automático.** Dois ventiladores ficam frente a frente dentro do óleo: o motor gira um, e o óleo em movimento gira o outro. Esse conversor de torque deixa o carro parado com a marcha engatada e multiplica o torque na saída por até 1,8 [M] ([EPA, 2015](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf)). O preço é calor no óleo, então uma embreagem trava os dois ventiladores logo depois da saída, a partir de 8 km/h em um câmbio da Mazda [P] ([EPA, 2016](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2016-01-1142-effect-adv-auto-trans-fuel-cons.pdf)). Uma bomba de óleo trabalha o tempo todo.

**Dupla embreagem.** São duas caixas manuais em uma, com as marchas ímpares em um eixo e as pares no outro. A próxima marcha já espera engatada, e a troca é só passar a força de uma embreagem para a outra, sem buraco.

**CVT.** Uma correia de aço corre entre dois pares de cones que abrem e fecham, o que permite qualquer relação. O motor fica na rotação em que gasta menos, mas os cones apertam a correia com muita força para ela não patinar, e esse aperto custa energia sem parar. Os dois últimos tipos estão descritos em um estudo de 2016 ([ICCT](https://theicct.org/wp-content/uploads/2021/06/PV-Tech-Transmissions_working-paper_08292016.pdf)).

### Uma fórmula descreve todas as perdas

Um arrasto que existe sempre, mais uma fração da carga:

```
arrasto = D*(0.5 + rpm/4000)                      // N·m; D é o valor a 2000 rpm
T_roda  = (T_motor - arrasto)*(1 - x)*relação     // relação = marcha × diferencial
```

| Câmbio | D, com a faixa plausível | x | Relações totais | rpm a 100 km/h | Base |
|---|---|---|---|---|---|
| Manual de 5 | 2 N·m (1,5 a 4) | 3% | 13,9 / 7,9 / 5,3 / 4,0 / 3,2 | 2.829 | perda medida em uma caixa de 6 marchas [M] |
| Automático de 6 | 6 N·m (4,4 a 10,5) | 4% | 13,49 / 8,23 / 5,38 / 3,76 / 2,81 / 2,25 | 1.989 | perda medida em um câmbio da GM [M]; relações médias dos EUA [P] |
| Dupla embreagem a seco | 2,5 N·m (2 a 3) | 3% | 14,87 / 9,08 / 5,93 / 4,14 / 3,10 / 2,48 | 2.193 | regra publicada [P], nenhum mapa medido |
| CVT | 7 N·m (5 a 9) | 5% | de 14,13 a 2,28 | 2.016 | perda medida, em gráfico de 2007 [M]; relações do Fiat Cronos [P] |
| Elétrico, uma marcha | 1 N·m, fixo | 0,9% | 7,94 | 7.020, no motor | mapa calculado do Chevrolet Bolt [P] |

D e x são ajustes das notas [C]. As fontes são uma tese americana para o manual ([Szweda, 2008](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline)), ensaios de bancada para o automático ([EPA, 2015](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf)), o relatório de um modelo oficial para dupla embreagem e CVT ([Argonne, 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)), a ficha do Cronos para as relações do CVT ([Stellantis](https://www.media.stellantis.com/br-pt/download-model-document/385)) e uma tese canadense para o elétrico ([McMaster, 2024](https://prod-ms-be.lib.mcmaster.ca/server/api/core/bitstreams/e73acd20-93da-4611-8643-b5cd38a8e72d/content)). Como o arrasto não depende da carga, ele pesa mais quando se pede pouca força: a 30 N·m o automático entrega 77%, e a 140 N·m, 92% [C]. O manual com esses valores dá na estrada o mesmo que os 92% fixos de hoje, então a calibração do motor continua valendo [C].

As regras de troca cabem em poucas linhas. As do automático resumem dois mapas publicados, um deles medido, e a do CVT segue a linha de menor consumo do motor do site [C]:

```
manual:      sobe a 2000-2500 rpm (cuidadoso) ou 3000 (médio) [S]; 1.2 s sem força por troca
automático:  sobe a 1700 + 4200*limita((pedal - 0.25)/0.7, 0, 1) rpm; desce a 85% disso
dupla:       como o automático, sem pausa
CVT:         rpm = max(1250, P_motor/(0.83*140 N·m)), com P em W e o resultado passado de rad/s para rpm
conversor:   s = rpm_saída/rpm_motor;  torque_saída = max(1, 1.83 - 0.98*s)*torque_entrada
             torque_entrada = C*rpm_motor², com C = 3.2e-5 até s = 0.6, 2.6e-5 em 0.8, 1.2e-5 em 0.9, 0 em 1
```

Parado em D, o conversor freia o motor com 17 N·m, e o gasto sobe de 0,52 para 0,84 L/h [C]. A EPA mediu um salto parecido em um Mazda 2.0, de 0,15 para 0,21 g/s [M] ([EPA](https://www.epa.gov/vehicle-and-fuel-emissions-testing/combining-data-complete-engine-alpha-maps)). Com o pé no fundo, de 0 a 100 km/h o modelo dá 13,4 s no manual, 12,1 no automático, 11,2 no CVT e 10,5 na dupla embreagem [C]. Essa diferença o visitante sente melhor que a do consumo.

### Brasil e Estados Unidos apontam para lados opostos

O modelo separa dois efeitos no automático. Com as perdas do manual e as marchas longas do automático, o mesmo 1.6 gasta 13% menos na estrada; as perdas maiores devolvem 6%, e o saldo é de −8% [C]. Os pares medidos nos EUA seguem essa lógica. No Nissan Versa 1.6, o CVT gasta 14% menos na cidade e 12% menos na estrada, com o manual a 3.007 rpm a 100 km/h e o CVT a 1.560. No VW Jetta, em que o manual e o automático de 8 marchas giram perto de 1.750 rpm, a diferença na estrada é de só 1% [M] ([EPA, 2022](https://pypi.org/project/fastsim/2.1.2/)).

No Brasil o sinal se inverte. Com o mesmo motor, o automático de 6 marchas declara de 4% a 15% mais energia que o manual; o CVT, de −1% a +5%; a única dupla embreagem com par, de +1% a +3% [P] ([Inmetro](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)). Com relações iguais nas duas caixas, o modelo dá de 6% a 7% a mais para o automático, dentro da faixa brasileira [C]. A explicação mais provável é que os manuais brasileiros já tenham marcha longa, mas ela não está provada: as notas não acharam a rotação desses carros a 100 km/h, e os dois pares da VW usam manual de 5 marchas e repetem o resultado. O controle de marchas curtas ou longas mostra os dois mundos sem tomar partido.

### O manual na cidade é o maior erro conhecido

O Versa manual mediu 15,4 km/L na cidade [M], e o modelo dá de 19 a 20 [C]. Testei o que explica a diferença. Com trocas perto de 3.000 rpm [S] e a partida a frio do teste oficial, o modelo cai para 16,3 km/L e sobram 6% de erro [C]. A norma americana pede apenas trocas "representativas" do uso real ([40 CFR 86.128-79](https://www.law.cornell.edu/cfr/text/40/86.128-79)), então a rotação exata usada no teste continua desconhecida. Para o site, isso vira lição: deixe a pessoa escolher a rotação de troca e ver o consumo mudar.

## A eletricidade muda a cidade, porque é lá que se freia

### O elétrico foi conferido de ponta a ponta

A bateria guarda energia, o inversor dosa a força e o motor gira as rodas por uma marcha só. Ele puxa forte desde parado e passa de 10 mil rpm, por isso dispensa câmbio. Parado, quase não gasta. E funciona ao contrário: na freada, as rodas giram o motor, que vira gerador. A perda do conjunto cabe em quatro termos:

```
n = rotação/rotação_base;  t = |torque|/torque_de_pico;  rotação_base = P_pico/T_pico
perda = P_pico*(0.00350*n + 0.00186*n² + 0.0379*t + 0.0743*t²)
P_elétrica = T*ω + perda        // acelerando, com T ≤ min(T_pico, P_pico/ω)
P_elétrica = -(T*ω - perda)     // freando: energia que volta
η_bateria  = 1 - 0.022*(potência em kW / capacidade em kWh)
tomada     = energia_da_bateria / 0.86
```

Os dois primeiros termos são o custo de girar (ferro e atrito), o terceiro se parece com a perda do inversor, e o quarto é o calor R·I² no cobre, porque o torque cresce com a corrente. A fórmula foi ajustada a 84 pontos de um mapa medido em bancada, com erro rms de 0,7 ponto de eficiência [C de M] ([Oak Ridge, 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf)). Como descreve um motor de 2012, é um pouco pessimista para um carro de 2026.

Para o carro do site, sugiro o motor do Nissan Leaf (80 kW, 253 N·m [P], relação 7,94 [M]), bateria de 40 kWh e 1.500 kg [S]. A 100 km/h a roda pede 12,6 kW, por causa do peso maior. O redutor leva 0,25 kW, motor e inversor, 1,6, os acessórios, 0,25, a bateria, 0,1, e o carregador, 2,4. São **17,3 kW na tomada contra 45,3 kW de gasolina** para quase o mesmo trabalho [C]. Na freada, de 80% a 86% da energia na roda chega à bateria, e de 67% a 75% volta a empurrar o carro; isso corta o consumo em 32% na cidade e 9% na estrada [C]. Abaixo de 15 km/h a recuperação some aos poucos. O limite de potência (40 kW), o de desaceleração (1,5 a 2 m/s²) e o corte com bateria cheia são suposições [S].

Com a massa e a força de resistência do Leaf 2013, medidas em pista ([INL, 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)), o modelo dá 128 Wh/km na cidade e 149 na estrada, na tomada, contra 125 e 150 medidos. Em oito velocidades constantes o erro médio é de 4%, com pior caso de −9% a 32 km/h [C contra M]. Nada foi ajustado para acertar esses números. A rua cobra mais que o laboratório: a 97 e a 113 km/h, o mesmo Leaf gastou 27% a mais na pista do que no dinamômetro [C de M].

O BYD Dolphin GS (70 kW, 180 N·m, 44,9 kWh) [P] ([BYD](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinGS_V2.pdf)) e o Renault Kwid E-Tech (48 kW, 113 N·m, 26,8 kWh) [P] ([Ficha Completa](https://www.fichacompleta.com.br/en/carros/renault/kwid-e-tech-techno-2026-eletricidade)) podem virar opções, mas não servem de teste: o CdA e o Crr deles foram calculados para acertar a etiqueta, e os 0,870 m² do Kwid são grandes demais para ser a área real [C]. Na etiqueta brasileira, `km/Le = 28.99*0.7/(MJ/km)`. O fator 0,7 já desconta o uso real no km/Le, e o MJ/km da mesma linha, não; misturar os dois cria um erro de 30% [C].

### O híbrido pleno é uma regra de liga e desliga

No arranjo **paralelo**, dois amigos empurram o mesmo carro: motor a gasolina e motor elétrico giram as rodas. No **divisor de potência** da Toyota, uma engrenagem planetária manda parte da força para as rodas e transforma o resto em eletricidade, e o motor escolhe a própria rotação ([Oak Ridge, 2010](https://info.ornl.gov/sites/publications/files/Pub26762.pdf)). No **série com embreagem** da Honda, o motor a gasolina vira uma usina que alimenta o elétrico, e só na estrada uma embreagem o liga às rodas ([Honda](https://global.honda/en/tech/two_motor_hybrid_system_honda_eHEV/)). Os três obedecem à mesma regra, que evita o motor quase vazio:

```
liga      se P_roda > P_liga, ou se a bateria está 120 Wh abaixo do alvo
desliga   se P_roda < 6 kW, depois de pelo menos 4 s ligado
ligado:   o motor nunca trabalha abaixo de P_min; o que sobra carrega a bateria
freada:   o motor elétrico recupera até 25 kW; as pastilhas fazem o resto

// eficiência do motor por fração da potência máxima, Prius 2016 no FASTSim [P]
fração = [0,   .005, .015, .04, .06,  .10, .14, .20, .40, .60, .80, 1]
efic   = [.08, .10,  .26,  .33, .355, .37, .38, .38, .35, .34, .33, .32]
```

| | Paralelo | Divisor de potência | Série com embreagem |
|---|---|---|---|
| P_liga, na roda | 9,5 kW [M, Jetta 2013] | 13 kW [M, Prius Prime 2017] | 15,5 kW [C, lido de gráfico da Honda sem escala] |
| P_min do motor | 12 kW [C] | 12 kW [C] | 15 kW [C] |
| Potência máxima do motor | 71 kW [P] | 71 kW [P] | 105 kW [P] |
| Do motor à roda | 0,94 [S] | 0,93 [S] | 0,83 pelo gerador; 0,96 com a embreagem, acima de 75 km/h [S] |
| Velocidade constante que acorda o motor | 90 km/h [C] | 103 km/h [C] | 110 km/h [C] |

Os limiares medidos foram lidos de gráficos ([Argonne, 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)), e o da Honda, de um artigo técnico da marca ([Honda, 2013](https://global.honda/en/technical-review/PDF/025-2/025-2_32e.pdf)). O teto de 25 kW na freada foi medido em um Prius 2010 [M] ([Argonne, 2010](https://publications.anl.gov/anlpubs/2010/06/67317.pdf)). O código completo e testado está em `hybrids.md`, seção 3. Sem nenhum parâmetro ajustado além da escolha entre duas curvas publicadas, a regra reproduz doze resultados oficiais de Corolla, Prius, Accord e Elantra híbridos ([EPA, 2022](https://pypi.org/project/fastsim/2.1.2/)), com erro médio de −0,9% e rms de 3,8% [C contra M]; refiz a conta e cheguei a 3,5%. Não troque essa curva pela predefinição Atkinson da seção anterior, cujo pico passa de 40%: com uma curva de pico 40%, o erro médio sobe para +5,5% [C].

Na cidade, pela conta das notas, 55% da economia vem da freada, 33% de não usar o motor em força pequena e só 7% de desligar no semáforo; na estrada, a freada cai para 36% [C, e a ordem da conta muda as parcelas]. O trajeto curto engana se a bateria começar e terminar com cargas diferentes. Corrija com `mL corrigido = mL queimado - 0.35*(Wh no fim - Wh no início)`, para gasolina de 31 MJ/L [C]. Sem isso, a mesma avenida marca de 44 a 92 mL; com isso, 82 a 83.

Cuidado com a régua. A 100 km/h constantes, no carro do site, o híbrido andaria 27% mais por litro que o 1.6 manual, 20% mais que o 1.6 com CVT e só 9% mais que o "carro normal" usado nas notas [C]. Compare sempre com o CVT, como no par americano do Corolla, e use a mesma gasolina nos dois.

### O leve é quase um carro comum, e o plug-in são dois

No **híbrido leve**, uma máquina elétrica na correia, do tamanho do alternador, desliga o motor no sinal, ajuda na saída e recupera até 3 kW [P] ([Stellantis](https://www.media.stellantis.com/em-en/fiat/press/fiat-launches-bio-hybrid-technology-in-brazil)). Sozinha, ela não move o carro. Em quatro pares do Inmetro o ganho é de 4% a 9% em km/L na cidade e de −3% a +1% na estrada [P]; o modelo dá +7% e 0% [C]. A Fiat anuncia 10,7% de economia na cidade para o Pulse e 11,5% para o Fastback [P]; pela etiqueta, calculei 8% e 4%.

O **plug-in** é um elétrico enquanto tem carga e um híbrido pesado quando ela acaba. No Prius Prime medido, a virada acontece entre 17% e 14% da bateria [M] ([Argonne](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)). Mostre dois consumos, em kWh e em litros, e nunca um número misturado: na Europa, os plug-ins registrados em 2023 têm 29 g de CO₂ por km no papel e **134 g/km no uso real** [M] ([ICCT, 2026](https://theicct.org/wp-content/uploads/2026/09/Report-PHEV-Sep-26.pdf)).

### O laboratório brasileiro marca menos para quase todo carro

As notas deixaram um conflito sem explicação: o Corolla híbrido faz 33,2 km/L na cidade e 32,4 na estrada no laboratório americano, e 23,9 e 21,5 no brasileiro, com a etiqueta desfeita. Calculei a mesma razão para oito modelos vendidos nos dois países, com a ressalva de que ano e versão podem diferir. Quatro carros comuns (Versa 1.6, Corolla 2.0, Corolla Cross 2.0 e Sentra 2.0) fazem no Brasil de 13% a 17% menos km/L na cidade e de 15% a 20% menos na estrada. Três híbridos a gasolina (Niro, RAV4 e Accord) ficam quase na mesma faixa, com −16% na cidade e de −13% a −21% na estrada. **Só o Corolla híbrido destoa, com −28% e −34%** [C de M e P].

O desconto entre os dois países, portanto, é geral, e não dos híbridos. A gasolina de teste explica uns 10 pontos, porque tem 28,99 MJ/L aqui e 32,05 lá [P]. O Corolla é o único flex entre os quatro híbridos, mas ser flex não faz diferença nos carros comuns, e a causa segue em aberto. Na prática, confira o simulador contra os números americanos, com 32,05 MJ/L. Para comparar com o Inmetro, desfaça a etiqueta com as fórmulas abaixo, use 28,99 MJ/L e espere o simulador de 4% a 14% otimista em energia.

```
cidade_lab  = 1.1805/(1/etiqueta - 0.003259)     // em milhas por galão; 1 mpg = 0.425144 km/L
estrada_lab = 1.3466/(1/etiqueta - 0.001376)
```

## No dia a dia, só parte dos efeitos foi medida

A nota sobre esses fatores traz as fontes, mas termina antes da tabela de valores do modelo. Usei os valores que já estão no site e rodei o código atual nas velocidades dos testes. Cada escolha mexe em um termo da conta: CdA (vidro, teto, asa), potência dos acessórios (ar-condicionado), pressão do vento (caminhão), atrito μ e Crr (piso), densidade do ar e torque (altitude).

| Fator | O que foi medido ou publicado | Valor no site | O site dá [C] | Situação |
|---|---|---|---|---|
| Vidros abertos | −4% a −8,5% de km/L no Corolla, −1% a −4% no Explorer [M] ([Oak Ridge](https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/)) | CdA +0,10 m² | −5% a 80 km/h, −8% a 129 | na faixa do sedã |
| Ar-condicionado | +1,13, +0,50 e +0,20 L/100 km a 50, 90 e 130 km/h, Kia Ceed 1.6 [M] ([Skrúcaný et al.](https://scidar.kg.ac.rs/bitstream/123456789/10627/1/10.18485-aeletters.2020.5.1.2.pdf)) | +1,5 kW | +0,77, +0,44 e +0,31 | certo na ordem de grandeza, fraco na cidade |
| Bagageiro vazio | −11% em um Altima, −2% em um RAV4, a 105 km/h [M] ([Consumer Reports](https://www.consumerreports.org/fuel-economy-efficiency/how-rooftop-carriers-affect-fuel-economy)) | +0,10 m² | −7% | na faixa |
| Caixa no teto | −22% no Corolla, −9% no Explorer, a 97 km/h [M] ([Oak Ridge](https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/)); +15% a +21% de combustível a 130, dez caixas [M] ([ADAC](https://presse.adac.de/meldungen/adac-ev/tests/dachboxen-im-adac-test.html)) | +0,26 m² | −15% a 97; +23% de combustível a 130 | na faixa a 97, alto a 130 |
| Duas bicicletas no teto | −28% no Altima, −19% no RAV4 [M] ([SlashGear, citando Consumer Reports](https://www.slashgear.com/2243558/bike-rack-switch-major-impact-mpg/)) | +0,42 m² | −24% a 105 km/h | na faixa |
| Árvore de Natal no teto | Cd +70% e −30% de km/L, túnel da GM [M] ([AutoConnectedCar](https://www.autoconnectedcar.com/2017/12/holiday-decorations-can-be-a-major-drag-on-your-vehicle/)) | +0,56 m² | −30% a 105 km/h | bate |
| Asa de corrida | mais de 80% da força para baixo por 7% a 8% do arrasto, carro GT2 [P, simulado] ([AFMC, 2012](https://people.eng.unimelb.edu.au/imarusic/proceedings/18/399%20-%20Boretti.pdf)) | 0,75 m² para baixo, +0,06 m² de CdA | 347 N a 100 km/h, 3% do peso | sem medição |
| Asas de Fórmula 1 | coeficiente 5,5 sobre 1,5 m², mais de 12 kN a 50 m/s [P] ([Symonds, Autosport](https://www.autosport.com/f1/news/what-f1-technical-directors-mean-when-they-talk-about-points-of-downforce-/10742951/)) | 8,25 m² e +1,4 m² | 12,4 kN | bate com o publicado |
| Atrás do caminhão | +11%, +20%, +27% e +39% de km/L a 30, 15, 6 e 3 m, teste de TV [M, popular] ([relato de estudante](https://pressbooks.nvcc.edu/app/uploads/sites/11/2018/05/Drafting-Behind-Big-Rigs-Mythbusters-Report.pdf)) | vento × (1 − 0,55·e^(−d/25 m)) [S] | +7%, +14%, +21% e +24% | abaixo do teste em toda distância |
| Chuva | μ de 0,5 a 0,7 no asfalto molhado [P] ([Wong](https://catalogimages.wiley.com/images/db/pdf/9780470170380.excerpt.pdf)); aquaplanagem a 94 km/h com 32 psi, para pneu liso ou água mais funda que o sulco [C de M] ([NASA](https://ntrs.nasa.gov/api/citations/19640000612/downloads/19640000612.pdf)) | μ 0,6, caindo com a velocidade; Crr +0,002 [S] | de 60 km/h a zero em 31 m, contra 16 no seco | μ apoiado em tabela, Crr é chute |
| Neve e gelo | μ 0,2 e 0,1 [P] ([Wong](https://catalogimages.wiley.com/images/db/pdf/9780470170380.excerpt.pdf)) | os mesmos; Crr +0,015 na neve [S] | de 60 km/h a zero em 65 e 130 m | μ apoiado em tabela, Crr é chute |
| Areia | Crr 0,30, contra 0,013 no asfalto [P] ([Wong, via hpwizard](https://hpwizard.com/tire-friction-coefficient.html)) | Crr 0,30 | resistência de 3,8 kN; máxima de 49 km/h | valor de tabela |
| Altitude | −3% de potência a cada 300 m no aspirado [P] ([Garrett](https://www.garrettmotion.com/news/newsroom/article/how-to-turbocharge-at-elevation-counteracting-lower-air-density/)); fórmula da atmosfera [P] ([NASA](https://www.grc.nasa.gov/www/k-12/airplane/atmosmet.html)) | ar e torque caem juntos | a 3.640 m: ar a 70%, 22,7 km/L a 100 km/h em vez de 19,0, e 0 a 100 em 16 s em vez de 11 | física sólida, consumo sem medição |

**Vidro ou ar-condicionado?** O vidro custa arrasto, que cresce com v². O ar-condicionado custa potência fixa, que se dilui com a distância. As duas curvas se cruzam, e o ponto depende do carro: perto de 97 km/h no Corolla com o compressor ligado metade do tempo [M] ([Departamento de Energia](https://www.energy.gov/node/2698173)) e a 121 km/h com ele no máximo; no Explorer, o ar-condicionado no máximo custou mais em toda a faixa testada [M] ([Oak Ridge, 2013](https://www.osti.gov/biblio/1092236-effects-air-conditioner-use-real-world-fuel-economy)). O site cruza a 102 km/h [C]. No elétrico as proporções mudam: a 100 km/h, calculei que os vidros abertos custam 9%, contra 7% no 1.6, porque não existe a perda fixa do motor para diluir o arrasto.

**Atrás do caminhão** é o número menos confiável da página. Duas minivans em teste ficaram com 63% a 75% do arrasto a até um carro de distância [M] ([PATH, 1998](https://escholarship.org/content/qt50q2p3sn/qt50q2p3sn.pdf?t=krnjpj)), e um ensaio canadense de 2026 achou até 20% menos arrasto no rastro do trânsito, com efeito a centenas de metros [M] ([NRC](https://saemobilus.sae.org/papers/wind-tunnel-study-traffic-wake-impacts-road-vehicle-aerodynamics-2026-01-0613)), enquanto a curva do site quase zera depois de 100 m. O aviso de segurança tem respaldo na própria conta: com a folga mínima de 2 segundos, ou 56 m a 100 km/h ([código de trânsito britânico](https://www.gov.uk/guidance/the-highway-code/general-rules-techniques-and-advice-for-all-drivers-and-riders-103-to-158)), o site dá uns 3% de economia [C].

**No turbo, a altitude pede outra regra.** O compressor compensa o ar rarefeito até o limite dele [P] ([Garrett](https://www.garrettmotion.com/news/newsroom/article/how-to-turbocharge-at-elevation-counteracting-lower-air-density/)), então não corte o torque na proporção da densidade como no aspirado.

## Contra o que conferir, e onde as fontes brigam

### Um alvo medido para cada tipo

Um modelo simples bem-feito costuma ficar dentro de 10% do valor medido, e muitas vezes de 5%: é o que o FASTSim, referência do governo americano, alcança em cerca de 700 veículos [P] ([NREL, 2021](https://www.nrel.gov/docs/fy22osti/81097.pdf)). As tolerâncias da tabela seguem essa régua e são sugestão minha [S].

| Tipo | Alvo | Valor medido | Modelo hoje [C] | Tolerância |
|---|---|---|---|---|
| 1.6 manual, estrada | Nissan Versa 2022, gasolina de 32,05 MJ/L | 22,2 km/L [M] | 22,1; o motor foi calibrado aqui | 2% |
| 1.6 manual, cidade | o mesmo carro, partida a frio | 15,4 km/L [M] | 16,3 com trocas a 3.000 rpm e partida a frio; 19 a 20 sem isso | 10% |
| Motores isolados | tabela de mapas deste relatório | por exemplo, 23,8 / 31,4 / 37,6% no turbo [M] | 23,9 / 30,7 / 37,4% | 2 pontos |
| Etanol | razão de distância com gasolina de teste, 226 versões | 0,685 [P] | cerca de 0,68 | 0,02 |
| Automático de 6 | perda a 2.000 rpm no câmbio da GM | arrasto de 4,4 a 10,5 N·m [M] | 6 N·m | dentro da faixa |
| CVT | Nissan Versa CVT 2022 | 25,3 na estrada e 17,9 km/L na cidade [M] | 25,8 e 18,2 | 5% |
| Dupla embreagem | Elantra 1.6 turbo e Mini 1.5, contra o manual | −10% / −6% e −7% / −2% de combustível [M] | −7% / −9% | sinal e ordem de grandeza |
| Elétrico | Nissan Leaf 2013, na tomada | 125 e 150 Wh/km, mais oito velocidades [M] | 128 e 149; erro médio de 4% | 5% |
| Híbrido pleno | Corolla híbrido americano 2022 | 34,5 km/L na cidade a quente, 32,4 na estrada [M] | 34,9 e 32,1 | 5% |
| Híbrido leve | quatro pares do Inmetro | +4% a +9% e −3% a +1% em km/L [P] | +7% e 0% | dentro da faixa |
| Plug-in sem carga | Prius Prime contra Prius, 2022 | 33 a 34 contra 33 km/L na cidade [M] | a regra do híbrido | 5% |
| Marcha lenta | motores medidos, reduzidos a 1,6 litro | 0,39 a 0,58 L/h [C de M] | 0,52 | dentro da faixa |

Os valores de Versa, Corolla, Prius, Elantra e Mini são da lista de testes de 2022 ([EPA](https://pypi.org/project/fastsim/2.1.2/)). **Correção:** o plano do projeto usa 33,2 km/L como alvo do Corolla híbrido na cidade. Esse valor inclui a partida a frio, que a regra não simula; o alvo a quente é 34,5. Com o alvo antigo e tolerância de 5%, um modelo certo poderia reprovar.

### Nove desacordos que a página deve admitir

| Assunto | Uma fonte | Outra fonte | O que usar |
|---|---|---|---|
| Energia do etanol hidratado | 21,34 MJ/L, estatística oficial [P] | 20,09, norma de ensaio [P] | 20,0, conferido pela razão de distância |
| Energia da gasolina de teste (22% de etanol) | 28,99 MJ/L, norma [P] | 30,0, pela mistura [C] | 28,99 ao comparar com o Inmetro |
| Automático contra manual | Brasil: +4% a +15% [P] | EUA: +1% na mediana de 403 pares [M] | mostrar a rotação, sem ranking |
| Híbrido pleno na estrada | Inmetro: +4% a +7% de km/L [P] | EPA: +4% a +34% [M] | pares da EPA, com a faixa à vista |
| Híbrido a velocidade constante | empate de 89 km/h para cima, simulação de 2016 [P] ([AFDC](https://afdc.energy.gov/data/10312)) | +20% sobre o CVT a 100 km/h, no modelo [C] | avisar que falta medição |
| Híbrido leve, Fastback na cidade | −11,5% de combustível, Fiat [P] | −4%, pela etiqueta [C de P] | a etiqueta |
| Perda do câmbio manual | 86% a 93% de eficiência, medição de 2008 [M] ([Szweda](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline)) | média de 96% em estudos mais antigos [M] | D = 2 e x = 3%, que dão 93% a 95% nos mesmos torques |
| Energia devolvida na freada, elétrico na estrada | 6% da energia da tomada [P] | 17%, na mesma página [P] ([fueleconomy.gov](https://fueleconomy.gov/feg/atv-ev.shtml)) | 6%, o único que fecha a soma da página |
| Queda do turbo a plena carga | forte, motor Honda medido [M] | quase nula até 4.000 rpm, modelos da Argonne [P] | joelho de 0,75 e aviso de ±15% |

Parte das fontes foi lida por resumo automático, e vale conferir o original antes de citar fora do projeto: Ficha Completa, páginas da Stellantis e da Honda, fueleconomy.gov, AFDC, o relatório do NREL, a tabela de marcha lenta do Departamento de Energia, os valores da AEA, o artigo da EPA sobre o Atkinson, o relatório da Argonne de 2010 e as três páginas abertas para este relatório, sobre a mistura de etanol e a norma americana de trocas. Faltam, e mudariam o quadro, quatro dados: um mapa medido de motor flex brasileiro 1.0 ou 1.6, um diesel pequeno, a perda de uma dupla embreagem a seco e as relações de marcha dos carros vendidos aqui.

## Conclusão

Visto pela conta, o tipo de motor importa menos que o regime em que ele trabalha. Turbo, diesel, CVT e híbrido são respostas diferentes ao mesmo problema, o motor a gasolina que gira demais e trabalha quase vazio: um encolhe o motor, outro tira o canudo, outro alonga a marcha, e o último desliga tudo quando a força pedida é pequena. O elétrico é o único que sai do problema, e por isso nele o arrasto e o peso aparecem sem disfarce. Dois mostradores, a carga do motor e o conta-giros, ligariam todos os tipos em uma história só, que uma criança acompanha pelo ponteiro e um estudante, pela fórmula.

A comparação com carros reais também muda o que o site pode prometer. Ele pode afirmar que o elétrico e o híbrido gastam muito menos na cidade, porque modelo e medições concordam. Não pode afirmar que turbo, automático ou dupla embreagem economizam, porque os pares reais apontam para os dois lados. Mostrar a faixa ao lado do número, e dizer qual laboratório serve de régua, ensina mais física do que uma casa decimal a mais.
