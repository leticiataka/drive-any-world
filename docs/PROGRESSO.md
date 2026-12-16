# Progresso

## Onde parou (15/12/2026)

Etapas 1 e 2 prontas e testadas. O site ainda não está no ar.

**Pendências para publicar:**
1. Autorizar o aplicativo do Claude no GitHub só para este repositório e enviar o código.
2. Ligar o GitHub Pages: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`, Save.
3. Corrigir a descrição do repositório (está "tyres", o projeto usa "tires") e preencher o endereço do site.

**Próximo passo:** etapa 3. O prompt está em `docs/proxima-etapa.md`.

## O que foi feito

- Protótipo em português aprovado; versão em inglês com o mesmo visual e o código dividido em módulos.
- Motor refeito com dados medidos. Ver `docs/calibration.md`.
- Escolhas do dia a dia, recibo de combustível e três missões novas. Ver `docs/everyday-numbers.md`.
- Pesquisa de motores, câmbios, elétricos e híbridos em `docs/pesquisa/`.

## O que não funcionou

- **Primeiro motor.** O atrito de motor antigo fazia o carro gastar um terço a mais. Só apareceu ao comparar com o teste oficial de um carro de verdade.
- **Ligar o Pages e enviar código pela linha de comando.** O acesso depende da autorização do dono do repositório.

## Para não esquecer

- O simulador escolhe sempre a melhor marcha. Na cidade ele fica otimista: 20 km/L onde o mesmo carro mediu 15,4.
- Andar atrás do caminhão é o número menos confiável do site: é uma estimativa entre poucos testes.
- O híbrido brasileiro mede bem menos que o americano do mesmo modelo, e a pesquisa não achou o motivo.
