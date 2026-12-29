# Progresso

## Onde parou (29/12/2026)

**No ar:** a versão 1 com a etapa 3A (motor novo, combustíveis e câmbios), em https://leticiataka.github.io/drive-any-world/. Toda mudança enviada para `main` aparece no site em um ou dois minutos.

**Ordem daqui para a frente:** estrutura, visual, desafios, avenida, raio-X. O motivo e as branches estão em `docs/PLANO.md`.

**Próximo passo:** a etapa Estrutura, que separa o site em quatro lugares e cinco páginas. `docs/proxima-etapa.md` guarda o prompt da 3B, a última dessa fila.

## O que foi feito

- Protótipo em português aprovado; versão em inglês com o mesmo visual e o código dividido em módulos.
- Motor refeito com dados medidos. Ver `docs/calibration.md`.
- Escolhas do dia a dia, recibo de combustível e três missões novas. Ver `docs/everyday-numbers.md`.
- Botão de milhas e galões.
- Pesquisa de motores, câmbios, elétricos e híbridos (`docs/pesquisa/motores-e-cambios.md`, com as fontes em `docs/pesquisa/notas/`) e da física de cada motor (`docs/pesquisa/fisica-dos-motores.md`).
- **Etapa 3A.** O site usa `js/powertrain.js`, que calcula cada perda separada. Bloco "Under the hood" com cinco motores, três combustíveis mais o diesel, quatro câmbios, controle de marchas longas ou curtas, conta-giros, carga do motor e comparação com o carro padrão. No modo pedal: pausa nas trocas, atraso do turbo, corte de injeção e motor que gira junto. São 75 testes, e as oito missões foram resolvidas no navegador, nas duas unidades.
- **Rascunho do site por temas.** Uma cópia com quatro lugares e cinco páginas, com a simulação de verdade. A física não mudou, e as oito missões foram resolvidas nele. O que ele ensinou está em `docs/PLANO.md`.

## O que não funcionou

- **Primeiro motor.** O atrito de motor antigo fazia o carro gastar um terço a mais. Só apareceu ao comparar com o teste oficial de um carro de verdade.
- **Placar em cima da régua no celular.** Em 360 px, um texto cobria o outro. Confira sempre a captura de tela, porque o teste de rolagem lateral não pega isso.
- **Câmbio indeciso.** Com pé leve, o manual trocava 1ª e 2ª sem parar, porque o carro perde velocidade na pausa. Ele agora só sobe a marcha se a próxima aguentar depois da pausa.
- **Regra pronta do CVT.** A da pesquisa gastava até 14% a mais em subida no 1.6 e 61% no turbo. O site procura a rotação que gasta menos.
- **CVT pesado no celular.** No modo pedal, procurar a melhor rotação a cada passo derrubava os quadros por segundo. A busca agora roda uma vez por quadro, e `num()` guarda o formatador de números.
- **Texto em canvas escapa dos testes de layout.** No celular, o "200" do gráfico encostava no "250 km/h". O eixo agora escolhe o passo que cabe (`js/axis.js`), e `test/axis.test.js` confere todos os mundos, nas duas unidades.
- **Avenida pesada.** Com o motor novo, cada toque nos controles levava 268 ms. A velocidade constante passou a ser calculada uma vez, e só o seu motorista é refeito: 10 ms.

## Para não esquecer

- A máxima do 1.6 no modelo é 203 km/h. O ensaio antigo dizia 200 porque esse era o fim do controle.
- O 0 a 100 do 1.6 é de 13,4 s. O ensaio antigo dava 13,1 porque não descontava o alternador da força do motor.
- Em velocidade constante, os outros câmbios só economizam pela marcha longa. O texto do bloco diz isso, e `test/hood.test.js` confere.
- O motor da página está sempre quente e, em velocidade constante, na melhor marcha. Dirigido assim no ciclo de cidade, o Versa faria 18,8 km/L; mediu 15,4. Trocando a 3.000 rpm o modelo dá 16,3, e com a partida a frio, 15,5.
- Andar atrás do caminhão é o número menos confiável do site: é uma estimativa entre poucos testes.
- Para conferir híbridos, use os números americanos. O laboratório brasileiro mede de 13% a 20% menos km/L em quase todo carro.
