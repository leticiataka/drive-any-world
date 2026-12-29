# Prompt da etapa 3B

**Quando:** depois de estrutura, visual, desafios e avenida. A ordem está em `docs/PLANO.md`.
**Onde rodar:** na tarefa agendada "Drive 6: raio-X do motor", que lê este arquivo. Também serve um chat novo do Claude, ou o Claude Code dentro da pasta do repositório.
**Anexos:** nenhum. A pesquisa e o código já estão no repositório.
**Antes:** a branch `estrutura` precisa estar no GitHub, com os quatro lugares prontos.

Copie daqui para baixo:

```
Etapa 3B de Drive Any World: raio-X do motor e painel de parâmetros

Baixe o repositório https://github.com/leticiataka/drive-any-world para o seu ambiente, com todas as branches. Trabalhe na branch raio-x, criada a partir de estrutura; se ela já existir, continue dela. Rode node --test: tudo precisa passar. Eram 75 testes na etapa 3A, e as etapas seguintes acrescentaram os delas. Se algo falhar, pare e me avise.

Leia CLAUDE.md, docs/PROJETO.md, docs/PLANO.md, docs/PROGRESSO.md e, se existir, docs/VISUAL.md antes de começar. Depois leia, em docs/pesquisa/fisica-dos-motores.md, as seções "A conta começa na roda e termina no tanque", "Os sete ralos, um por um", "O que muda com o tempo" e "Os parâmetros".

Objetivo: a pessoa vê para onde vai cada gota de combustível e mexe em cada peça do motor para ver o que muda.

Onde entra: no lugar X-ray (#xray), que até aqui só tem um aviso. Não crie uma página /engine/. O X-ray tem arquivos próprios de código, estilo, textos e testes; fora deles, mexa no mínimo necessário.

Entrada:
- runEngine() em js/powertrain.js já devolve cada perda em watts (flows), o atrito de cada peça (rub), a mistura (lambda), a pressão do coletor (intake), a temperatura do escapamento e os fatores da eficiência (why). A soma de flows é igual ao combustível.
- tune(motor, mudanças) cria um motor com outros números. A tabela "Os parâmetros" do relatório dá o nome de cada um no código, a faixa testada, o efeito e o nível: A fica à vista, B vai para grupos que se abrem, C não aparece.
- test/drive-cycle.js dirige um carro nos ciclos oficiais, com partida a frio (coldStart, warmUp, startExtra, idleSpeed). Para o site usar, essa conta passa para js/, e os testes importam de lá.
- underHood(s) em js/physics.js guarda cada motor pelo nome. Um motor configurado precisa de uma chave que mude quando os números mudam.
- A página Engine do Lab já tem quatro dos seis parâmetros de nível A: motor, combustível, câmbio e marchas longas ou curtas. Faltam a rotação de troca e a temperatura do dia.

Entrega:
- Raio-X, em inglês, com o visual que estiver na branch e as mesmas unidades do site: as perdas do momento, lado a lado com ar e pneus. Tocar em uma perda abre a conta dela passo a passo, com os números daquele instante.
- Os parâmetros de nível B, do que mais mexe no consumo para o que menos mexe. Cada um mostra o valor padrão, o mínimo, o máximo, a fonte e o efeito que tem no consumo.
- Comparação entre dois motores, lado a lado.
- Partida a frio: água e óleo esquentando, com a temperatura do dia.
- Rotação de troca, e o consumo nos ciclos oficiais de cidade e de estrada ao lado do que o Nissan Versa de verdade mediu.
- Na página Engine do Lab, só um botão que leva ao X-ray. O motor configurado vale nos dois lugares e entra no recibo.

O que já se sabe:
- A 100 km/h, de cada 100 partes de energia no 1.6, 27 empurram o carro, 29 saem pelas paredes do cilindro, 26 pelo escapamento, 8 viram atrito, 5 bombeio, 3 ficam no câmbio e nos acessórios e 2 não queimam.
- No ciclo de cidade, o Versa manual faz 18,8 km/L sempre quente e na melhor marcha, 16,3 trocando a 3.000 rpm e 15,5 com a partida a frio. O carro de verdade mediu 15,4.
- Um runEngine() leva de 7 a 9 microssegundos no computador; o teste oficial de cidade, 12 ms; o de estrada, 18 ms. Calcule os ciclos quando o controle parar.
- Dos 29 parâmetros do 1.6, 12 mudam o consumo em menos de 5% na cidade.

Limites:
- Não mude Lab, Challenges nem Street além do botão da página Engine e do recibo.
- O padrão continua sendo o 1.6 manual com gasolina.
- O motor configurado não vale nos desafios, porque um motor irreal resolveria quase todos. Se achar melhor o contrário, diga por quê antes de mudar.
- Elétrico e híbridos ficam para as etapas 4 e 5.
- Número novo só com fonte em docs/ e com teste.
- Todo valor mostrado funciona nas duas unidades (js/units.js).

Pronto quando:
- npm test passa, com testes novos: a soma das perdas mostradas é igual ao combustível, com erro de até 0,1%, em qualquer combinação de parâmetros; Versa manual em 15,4 km/L na cidade (erro de até 10%); Versa CVT em 24,9 na estrada e 17,9 na cidade (até 5%); partida a frio de 8% a 17% mais cara nos primeiros 505 s a 24 °C; cada parâmetro muda o consumo no sentido e na ordem de grandeza da tabela do relatório.
- Mexer em um controle responde em menos de 16 ms no computador, sem contar os ciclos.
- Os desafios continuam com solução conferida no navegador, nas duas unidades.
- Nenhum erro no console, nenhuma rolagem lateral e nenhum texto cortado em 360 px, 390 px e 1.280 px, no tema claro e no escuro, nos quatro lugares.
- README, docs/calibration.md e o texto sobre o que o modelo simplifica mostram o que mudou.

Como trabalhar:
- Em um chat comigo: comece me mostrando o plano e as dúvidas, espere minha aprovação antes de mudar o código e não faça commit nem push antes de eu pedir.
- Em uma tarefa agendada: valem as regras dela. Não espere resposta; decida, registre o motivo e faça push só da branch raio-x.
- Nos dois casos, nunca faça commit nem push na main.

No fim: rode a verificação e mostre a saída, registre a etapa em docs/etapas/raio-x.md e me mostre fotos do X-ray no celular e no computador.
```
