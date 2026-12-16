# Prompt da próxima etapa

**Onde rodar:** Claude Code, numa sessão nova, dentro da pasta do repositório `drive-any-world`.
**Anexos:** nenhum. A pesquisa já está em `docs/pesquisa/`.
**Antes, à mão:** baixar a versão mais recente do repositório (`git pull`) e conferir que `npm test` passa.

Copie daqui para baixo:

```
Etapa 3 de Drive Any World: motores a combustão, combustíveis e câmbios

Leia docs/PROJETO.md, docs/PLANO.md e docs/PROGRESSO.md antes de começar. Depois leia, em docs/pesquisa/notas/, combustion_engines.md (seções 1, 3 e 4) e transmissions.md (seções 2, 4, 5 e 7).

Objetivo: a pessoa troca motor, combustível e câmbio e vê, no mesmo carro, o que muda no consumo, na arrancada e nas rotações. Hoje existe um motor só, o 1.6, e um câmbio que escolhe sempre a melhor marcha.

Entrada:
- Motores: 1.0, 1.6 (continua o padrão), 2.0, 1.0 turbo e diesel 1.6. Use a tabela da seção 3 de combustion_engines.md. Turbo e diesel pedem a mudança de código descrita ali: a perda por bombeamento usa 11 bar como referência em todos os motores, e o enriquecimento usa a pressão máxima de cada um.
- Combustíveis, em MJ por litro: gasolina com 10% de etanol, 31 (padrão); gasolina brasileira, 29,0; etanol, 20,0 com eficiência x 1,025 e torque x 1,07 (no turbo, só potência x 1,06); diesel, 35,2. Etanol e gasolina só nos motores de ciclo Otto.
- Câmbios: manual (padrão), automático de 6 marchas, dupla embreagem e CVT. Perda de todos: arrasto = D x (0,5 + rpm/4000) em N·m, e depois x por cento da carga. D e x estão na seção 2 de transmissions.md; relações na 4; regras de troca na 5. No elétrico isso será reaproveitado.
- Corrija também o que a pesquisa apontou no motor atual: torque menor em baixa rotação (0,77 do máximo a 1.500 rpm, 0,91 a 2.500) e freio motor 10% mais forte.
- Na página, um bloco novo "Under the hood", com três grupos de botões no mesmo estilo dos que já existem. Cada troca entra no recibo.

Limites:
- Não mude o visual aprovado nem a cena do topo.
- O padrão continua sendo o 1.6 manual com gasolina, para os links e as missões atuais valerem.
- Elétrico e híbridos ficam para as etapas 4 e 5, mas deixe o código pronto para receber um motor sem marchas.
- Número novo só com fonte em docs/ e com teste.

Pronto quando:
- npm test passa, com testes novos para: Nissan Versa manual em 22,2 km/L na estrada (erro até 2%); Versa CVT em 25,3 na estrada e 17,9 na cidade (até 5%); distância com etanol entre 0,66 e 0,71 da distância com gasolina de 30 MJ/L.
- As oito missões têm solução conferida no navegador. Se algum limite de missão deixar de fazer sentido, proponha o novo valor antes de mudar.
- Nenhum erro no console e nenhuma rolagem lateral em 360 px, 390 px e 1.280 px, no tema claro e no escuro.
- README, docs/calibration.md, docs/everyday-numbers.md e o rodapé da página mostram os números novos.

Comece em plan mode: investigue, me mostre o plano e as dúvidas, e espere minha aprovação.
No fim: rode a verificação e mostre a saída, atualize docs/PROGRESSO.md e docs/PLANO.md e escreva em docs/proxima-etapa.md o prompt da etapa 4.
```
