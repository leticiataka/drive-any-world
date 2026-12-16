# Plano

Só as próximas três etapas estão detalhadas. As outras ganham detalhe quando chegar a vez, porque o que se aprende no caminho muda o plano.

| | Etapa | Situação |
|---|---|---|
| **A. Simulação** | 1. Laboratório em inglês com seis mundos | pronta, falta ir ao ar |
| | 2. Escolhas do dia a dia, recibo e motor calibrado | pronta, falta ir ao ar |
| **B. Motores** | 3. Motores a combustão, combustíveis e câmbios | **próxima** |
| | 4. Carro elétrico | a fazer |
| | 5. Híbridos | a fazer |
| **C. Jogo** | 6. Planeta misterioso | a fazer |
| | 7. O tanque: ir o mais longe possível com poucos litros | a fazer |
| | 8. Ranking mundial | a fazer |
| **D. Curvas** | 9. Curvas, aderência de lado e capotamento | a fazer |

## Etapa 3: motores a combustão, combustíveis e câmbios

**Objetivo.** A pessoa troca motor, combustível e câmbio e vê, no mesmo carro, o que muda no consumo, na arrancada e nas rotações.

**Entrada.** `docs/pesquisa/notas/combustion_engines.md` (seções 3 e 4) e `docs/pesquisa/notas/transmissions.md` (seções 2, 4, 5 e 7). Os valores já estão prontos para usar.

**Entrega.**
- Motores: 1.0, 1.6 (padrão), 2.0, 1.0 turbo e diesel 1.6.
- Combustíveis: gasolina com 10% de etanol (padrão), gasolina brasileira, etanol e diesel.
- Câmbios: manual (padrão), automático de 6 marchas, dupla embreagem e CVT.
- Curva de torque real em baixa rotação e freio motor 10% mais forte.
- Cada troca aparece no recibo.

**Verificação.**
- O Nissan Versa manual continua em 22,2 km/L na estrada, com erro de até 2%.
- O Versa CVT chega a 25,3 km/L na estrada e 17,9 na cidade, com erro de até 5%.
- Com etanol o carro anda entre 0,66 e 0,71 do que anda com a gasolina de teste brasileira (22% de etanol, 30 MJ/L). O medido em 226 carros foi 0,685.
- As oito missões têm solução, sem erro no console, em 360 px e no computador.

**Risco.** A curva de torque real deixa o carro mais lento: de 0 a 100 km/h, a pesquisa prevê 13,4 s em vez de 11. Missões, testes e textos que citam esses números mudam junto.

## Etapa 4: carro elétrico

**Objetivo.** Mostrar por que o elétrico brilha na cidade e perde vantagem na estrada, e ver a energia voltar para a bateria na descida e na freada.

**Entrada.** `docs/pesquisa/notas/electric.md`. A seção 3 tem a fórmula de perdas, a 5 os limites da regeneração e a 8 a comparação justa com gasolina.

**Entrega.** Motor elétrico com uma marcha só, bateria com carga visível, frenagem regenerativa, consumo em kWh por 100 km e um motorista elétrico na corrida.

**Verificação.**
- O Nissan Leaf 2013 gasta 125 Wh/km na cidade e 150 na estrada, medidos na tomada, com erro de até 5%.
- Em velocidade constante, a média do erro contra as medições de 64 a 113 km/h fica abaixo de 6%.
- Numa descida longa a carga da bateria sobe; no plano, nunca.

## Etapa 5: híbridos

**Objetivo.** Mostrar quando o motor a gasolina liga e desliga, e por que o híbrido ganha muito na cidade e pouco na estrada.

**Entrada.** `docs/pesquisa/notas/hybrids.md`. A seção 3 tem a regra de controle pronta (`hybridStep`) e a 5 a correção pela carga da bateria.

**Entrega.** Três tipos: híbrido leve, híbrido pleno e plug-in. O plug-in aparece em dois modos separados, elétrico e híbrido, porque na Europa os carros de 2023 emitiram 4,6 vezes o valor oficial no uso real.

**Verificação.**
- O Corolla Hybrid americano dá 33,2 km/L na cidade e 32,4 na estrada, com erro de até 5%.
- Na avenida, começar com a bateria cheia ou vazia muda o resultado corrigido em menos de 2 mL.

## Depois

6. **Planeta misterioso.** O site sorteia gravidade e ar; a pessoa descobre os dois só dirigindo e medindo.
7. **O tanque.** Um modo em `/game/`: poucos litros, uma estrada com subidas, vento e postos de surpresa, e o recorde guardado no navegador.
8. **Ranking mundial.** Precisa de um serviço externo, porque o GitHub Pages não guarda dados. Como a física dá sempre o mesmo resultado para os mesmos comandos, o servidor pode refazer a viagem e recusar recorde falso.
9. **Curvas.** Outra física: aderência de lado, transferência de peso e capotamento.
