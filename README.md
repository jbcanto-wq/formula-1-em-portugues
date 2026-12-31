# Fórmula 1 em Português 🏎️🇧🇷

👉 **Abrir o aplicativo: https://jbcanto-wq.github.io/formula-1-em-portugues/**

**[⬇️ Baixar o app Android (APK)](https://github.com/jbcanto-wq/formula-1-em-portugues/releases/latest/download/f1.apk)**

Aplicativo de fã, em português brasileiro e com letra grande, para acompanhar
a Fórmula 1 sem complicação.

## O que ele mostra

- **Início**: próxima corrida de 2027, contagem de dias e situação do campeonato.
- **Pontos**: pilotos e equipes de 2027 com números, brasileiros em destaque (Bortoleto, Audi, nº 5; Câmara, Haas, nº 50). Antes da primeira corrida, todo mundo com zero ponto.
- **Calendário**: os 24 GPs de 2027 confirmados pela FIA, com treinos livres, sprints, classificações e corridas, tudo em horário de Brasília. Testes de pré-temporada de 24 a 27 de fevereiro, no Bahrein. Primeira corrida: GP do Bahrein, 14 de março de 2027, às 12h de Brasília.
- **Ao vivo**: última sessão com desenho da pista, posição dos carros,
  replay dos minutos finais, ordem com diferenças e telemetria do piloto
  escolhido (velocidade, giro do motor, marcha, acelerador e freio).

## Como abrir

Não precisa instalar nada. Duas formas:

1. Baixe a pasta e abra o arquivo `index.html` no navegador.
2. Ou sirva a pasta com um servidor simples e abra o endereço no navegador:

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

Funciona no celular e no computador. É só HTML, CSS e JavaScript,
sem framework pesado.

## Fontes de dados

Dados públicos e gratuitos, sem chave de acesso:

- [OpenF1](https://openf1.org/): sessão, posições, intervalos, telemetria
  e localização dos carros.
- [Jolpica](https://api.jolpi.ca/): classificação e calendário.

Atenção: os dados **ao vivo** da OpenF1, durante a sessão, são pagos
(plano de apoiador do projeto). De graça, os dados chegam cerca de
30 minutos depois do fim da sessão. Por isso a aba Ao vivo mostra a
última sessão já liberada, com replay.

## Aviso importante

Projeto de fã, **não oficial**. Não é ligado à Fórmula 1, à FIA, às
equipes nem aos pilotos. Sem imagens oficiais, sem logos e sem vídeo:
o desenho da pista é feito a partir dos pontos de posição dos carros.

## Meus outros apps

- [Controle de Entregas](https://github.com/jbcanto-wq/Entregas-): acompanhe suas compras
- [MegaCheck](https://github.com/jbcanto-wq/megacheck): confira jogos da Mega-Sena e Lotofácil

## Licença

[MIT](LICENSE). Pode usar, estudar e melhorar.
