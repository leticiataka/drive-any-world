# Plano

Só as próximas três etapas estão detalhadas. As outras ganham detalhe quando chegar a vez, porque o que se aprende no caminho muda o plano.

| | Etapa | Situação |
|---|---|---|
| **A. Simulação** | 1. Laboratório em inglês com seis mundos | no ar |
| | 2. Escolhas do dia a dia, recibo, motor calibrado e botão de unidades | no ar |
| **B. Motores** | 3. Motores a combustão, combustíveis e câmbios | **próxima** |
| | 4. Carro elétrico | a fazer |
| | 5. Híbridos | a fazer |
| **C. Jogo** | 6. Planeta misterioso | a fazer |
| | 7. O tanque: ir o mais longe possível com poucos litros | a fazer |
| | 8. Ranking mundial | a fazer |
| **D. Curvas** | 9. Curvas, aderência de lado e capotamento | a fazer |

## Etapa 3: motores a combustão, combustíveis e câmbios

**Objetivo.** A pessoa troca motor, combustível e câmbio e vê, no mesmo carro, o que muda no consumo, na arrancada e nas rotações.

**Entrada.** `docs/pesquisa/motores-e-cambios.md`, com os valores prontos para o código. Os detalhes estão em `docs/pesquisa/notas/combustion_engines.md` e `transmissions.md`.

**Entrega.**
- Motores: 1.0, 1.6 (padrão), 2.0, 1.0 turbo e diesel 1.6.
- Combustíveis: gasolina com 10% de etanol (padrão), gasolina brasileira, etanol e diesel.
- Câmbios: manual (padrão), automático de 6 marchas, dupla embreagem e CVT.
- Um controle de **marchas curtas ou longas**, separado do motor e do câmbio. Sem ele, o site daria ao turbo ou ao automático uma economia que vem só da rotação baixa.
- Conta-giros e carga do motor à vista: são eles que explicam a diferença entre todos os tipos.
- Curva de torque real em baixa rotação, pausa de 1,2 s por troca no manual e freio motor 10% mais forte.
- Cada troca aparece no recibo.

**Verificação.**
- O Nissan Versa manual continua em 22,2 km/L na estrada, com erro de até 2%.
- Na cidade, o mesmo carro chega a 15,4 km/L com erro de até 10%, trocando a 3.000 rpm e com partida a frio. Hoje o modelo dá 20.
- O Versa CVT chega a 25,3 km/L na estrada e 17,9 na cidade, com erro de até 5%.
- Com etanol o carro anda de 0,665 a 0,705 do que anda com gasolina de 30 MJ/L, a de teste brasileira. O medido em 226 carros foi 0,685.
- As oito missões têm solução nas duas unidades, sem erro no console, em 360 px e no computador.

**Risco.** A pausa nas trocas deixa o carro mais lento: de 0 a 100 km/h, a pesquisa prevê 13,4 s no manual em vez de 11. Missões, testes e textos que citam esses números mudam junto.

**O que a página não pode prometer.** Turbo, automático e dupla embreagem não economizam sempre: pares de carros reais apontam para os dois lados.

## Etapa 4: carro elétrico

**Objetivo.** Mostrar por que o elétrico brilha na cidade e perde vantagem na estrada, e ver a energia voltar para a bateria na descida e na freada.

**Entrada.** `docs/pesquisa/motores-e-cambios.md` e `docs/pesquisa/notas/electric.md`. Nas notas, a seção 3 tem a fórmula de perdas, a 5 os limites da regeneração e a 8 a comparação justa com gasolina.

**Entrega.** Motor elétrico com uma marcha só, bateria com carga visível, frenagem regenerativa, consumo em kWh por 100 km e um motorista elétrico na corrida.

**Verificação.**
- O Nissan Leaf 2013 gasta 125 Wh/km na cidade e 150 na estrada, medidos na tomada, com erro de até 5%.
- Em velocidade constante, a média do erro contra as medições de 64 a 113 km/h fica abaixo de 6%.
- Numa descida longa a carga da bateria sobe; no plano, nunca.

## Etapa 5: híbridos

**Objetivo.** Mostrar quando o motor a gasolina liga e desliga, e por que o híbrido ganha muito na cidade e pouco na estrada.

**Entrada.** `docs/pesquisa/motores-e-cambios.md` e `docs/pesquisa/notas/hybrids.md`. Nas notas, a seção 3 tem a regra de controle pronta (`hybridStep`) e a 5 a correção pela carga da bateria.

**Entrega.** Três tipos: híbrido leve, híbrido pleno e plug-in. O plug-in aparece em dois modos separados, elétrico e híbrido, porque na Europa os carros de 2023 emitiram 4,6 vezes o valor oficial no uso real.

**Verificação.**
- O Corolla Hybrid americano dá 34,5 km/L na cidade, com motor quente, e 32,4 na estrada, com erro de até 5%. O valor oficial da cidade é 33,2, mas inclui a partida a frio, que a regra não simula.
- Na avenida, começar com a bateria cheia ou vazia muda o resultado corrigido em menos de 2 mL.

## Depois

6. **Planeta misterioso.** O site sorteia gravidade e ar; a pessoa descobre os dois só dirigindo e medindo.
7. **O tanque.** Um modo em `/game/`: poucos litros, uma estrada com subidas, vento e postos de surpresa, e o recorde guardado no navegador.
8. **Ranking mundial.** Precisa de um serviço externo, porque o GitHub Pages não guarda dados. Como a física dá sempre o mesmo resultado para os mesmos comandos, o servidor pode refazer a viagem e recusar recorde falso.
9. **Curvas.** Outra física: aderência de lado, transferência de peso e capotamento.
