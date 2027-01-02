"use strict";

/* Fórmula 1 em Português
   Projeto de fã, não oficial.
   Fontes públicas e gratuitas:
   - OpenF1 (https://api.openf1.org/v1): sessão, posições, intervalos,
     telemetria e localização dos carros. Dados ao vivo são pagos;
     de graça, chegam cerca de 30 minutos depois do fim da sessão.
   - Jolpica (https://api.jolpi.ca/ergast/f1): classificação e calendário,
     sem chave de acesso. */

const OPENF1 = "https://api.openf1.org/v1";
const JOLPICA = "https://api.jolpi.ca/ergast/f1";

const $ = (id) => document.getElementById(id);

/* A OpenF1 gratuita aceita poucos pedidos por segundo.
   Sem espaçar, ela derruba as conexões e a aba fica vazia.
   Por isso os pedidos dela passam por uma fila, um de cada vez,
   com nova tentativa se a fonte recusar. */
let filaOpenF1 = Promise.resolve();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pegarJSON(url) {
  if (!url.startsWith(OPENF1)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  const tarefa = filaOpenF1.then(async () => {
    let ultimoErro = null;
      let esperaRetry = 1200;
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      try {
        const r = await fetch(url);
        if (r.ok) return r.json();
        ultimoErro = new Error("HTTP " + r.status);
          // limite gratuito: cerca de 30 pedidos por minuto.
          // Se a fonte recusar (429), espera mais para tentar de novo.
          esperaRetry = r.status === 429 ? 6000 * (tentativa + 1) : 1200 * (tentativa + 1);
        if (r.status !== 429 && r.status < 500) break;
      } catch (e) {
        ultimoErro = e;
      }
      // limite gratuito da OpenF1: cerca de 30 pedidos por minuto.
        // Se ela recusar (429), espera mais antes de tentar de novo.
        await esperar(esperaRetry);
    }
    throw ultimoErro || new Error("fonte indisponível");
  });
  // próximo pedido só começa depois de uma pausa curta
  filaOpenF1 = tarefa.then(() => esperar(450), () => esperar(450));
  return tarefa;
}

function esc(t) {
  return String(t ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

/* A troca de abas fica no index.html, para funcionar mesmo se
   este arquivo falhar. Aqui só expomos o carregamento do Ao vivo. */


/* ---------- Temporada 2027 ----------
   Calendário confirmado pela FIA (horários oficiais divulgados em
   9 de dezembro de 2026), já convertido para Brasília.
   Grid e números da lista oficial de inscritos da FIA para 2027.
   A classificação automática da Jolpica entra sozinha quando a
   temporada começar; até lá, todo mundo com zero ponto. */
const TEMPORADA = 2027;
const PILOTOS_2027 = [
  [12, "Andrea Kimi Antonelli", "Mercedes"],
  [63, "George Russell", "Mercedes"],
  [16, "Charles Leclerc", "Ferrari"],
  [44, "Lewis Hamilton", "Ferrari"],
  [3, "Max Verstappen", "Red Bull"],
  [6, "Isack Hadjar", "Red Bull"],
  [4, "Lando Norris", "McLaren"],
  [81, "Oscar Piastri", "McLaren"],
  [30, "Liam Lawson", "Racing Bulls"],
  [41, "Arvid Lindblad", "Racing Bulls"],
  [10, "Pierre Gasly", "Alpine"],
  [43, "Franco Colapinto", "Alpine"],
  [87, "Oliver Bearman", "Haas"],
  [50, "Rafael Câmara", "Haas", true],
  [27, "Nico Hülkenberg", "Audi"],
  [5, "Gabriel Bortoleto", "Audi", true],
  [23, "Alexander Albon", "Williams"],
  [55, "Carlos Sainz", "Williams"],
  [14, "Fernando Alonso", "Aston Martin"],
  [18, "Lance Stroll", "Aston Martin"],
  [11, "Sergio Pérez", "Cadillac"],
  [77, "Valtteri Bottas", "Cadillac"],
];
const EQUIPES_2027 = ["Mercedes", "Ferrari", "Red Bull", "McLaren",
  "Racing Bulls", "Alpine", "Haas", "Audi", "Williams",
  "Aston Martin", "Cadillac"];

const CALENDARIO_2027 = [
 {
  "gp": "GP do Bahrein",
  "circuito": "Circuito Internacional do Bahrein",
  "local": "Sakhir, Bahrein",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-03-12T08:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-03-12T12:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-03-13T09:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-03-13T13:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-03-14T12:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Arábia Saudita",
  "circuito": "Circuito Corniche de Jeddah",
  "local": "Jeddah, Arábia Saudita",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-03-19T10:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-03-19T14:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-03-20T10:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-03-20T14:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-03-21T15:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Austrália",
  "circuito": "Albert Park",
  "local": "Melbourne, Austrália",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-04-01T22:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-04-02T02:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-04-02T22:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-04-03T02:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-04-04T02:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP do Japão",
  "circuito": "Suzuka",
  "local": "Suzuka, Japão",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-04-08T23:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-04-09T03:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-04-09T23:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-04-10T03:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-04-11T03:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da China",
  "circuito": "Circuito Internacional de Xangai",
  "local": "Xangai, China",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-04-16T02:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-04-16T06:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-04-17T01:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-04-17T05:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-04-18T04:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Miami",
  "circuito": "Autódromo Internacional de Miami",
  "local": "Miami, Estados Unidos",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-04-30T14:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-04-30T18:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-05-01T13:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-05-01T17:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-05-02T17:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP do Canadá",
  "circuito": "Circuito Gilles Villeneuve",
  "local": "Montreal, Canadá",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-05-21T13:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-05-21T17:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-05-22T13:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-05-22T17:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-05-23T16:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Mônaco",
  "circuito": "Circuito de Mônaco",
  "local": "Monte Carlo, Mônaco",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-06-04T07:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-06-04T11:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-06-05T07:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-06-05T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-06-06T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Portugal",
  "circuito": "Autódromo Internacional do Algarve",
  "local": "Portimão, Portugal",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-06-18T09:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-06-18T13:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-06-19T08:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-06-19T12:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-06-20T11:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Grã-Bretanha",
  "circuito": "Silverstone",
  "local": "Silverstone, Reino Unido",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-07-02T08:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-07-02T12:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-07-03T08:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-07-03T12:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-07-04T11:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Áustria",
  "circuito": "Red Bull Ring",
  "local": "Spielberg, Áustria",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-07-09T08:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-07-09T12:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-07-10T07:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-07-10T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-07-11T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Bélgica",
  "circuito": "Spa-Francorchamps",
  "local": "Spa, Bélgica",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-07-23T08:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-07-23T12:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-07-24T07:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-07-24T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-07-25T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Hungria",
  "circuito": "Hungaroring",
  "local": "Budapeste, Hungria",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-07-30T08:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-07-30T12:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-07-31T07:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-07-31T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-08-01T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Itália",
  "circuito": "Autódromo Nacional de Monza",
  "local": "Monza, Itália",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-09-03T07:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-09-03T11:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-09-04T07:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-09-04T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-09-05T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Espanha",
  "circuito": "Madring",
  "local": "Madri, Espanha",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-09-10T08:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-09-10T12:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-09-11T07:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-09-11T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-09-12T10:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP do Azerbaijão",
  "circuito": "Circuito Urbano de Baku",
  "local": "Baku, Azerbaijão",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-09-24T05:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-09-24T09:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-09-25T05:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-09-25T09:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-09-26T08:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Turquia",
  "circuito": "Istanbul Park",
  "local": "Istambul, Turquia",
  "sessoes": [
   {
    "nome": "Treino livre 1 (a confirmar)",
    "quando": "2027-10-01T07:30:00-03:00"
   },
   {
    "nome": "Treino livre 2 (a confirmar)",
    "quando": "2027-10-01T11:00:00-03:00"
   },
   {
    "nome": "Treino livre 3 (a confirmar)",
    "quando": "2027-10-02T06:30:00-03:00"
   },
   {
    "nome": "Classificação (a confirmar)",
    "quando": "2027-10-02T10:00:00-03:00"
   },
   {
    "nome": "Corrida (a confirmar)",
    "quando": "2027-10-03T09:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Singapura",
  "circuito": "Circuito Urbano Marina Bay",
  "local": "Singapura",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-10-08T06:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-10-08T10:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-10-09T06:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-10-09T10:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-10-10T09:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP dos Estados Unidos",
  "circuito": "Circuito das Américas",
  "local": "Austin, Estados Unidos",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-10-22T14:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-10-22T18:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-10-23T14:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-10-23T18:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-10-24T17:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP da Cidade do México",
  "circuito": "Autódromo Hermanos Rodríguez",
  "local": "Cidade do México, México",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-10-29T14:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-10-29T18:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-10-30T14:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-10-30T18:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-10-31T17:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de São Paulo",
  "circuito": "Autódromo José Carlos Pace",
  "local": "Interlagos, São Paulo, Brasil",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-11-05T11:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-11-05T15:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-11-06T11:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-11-06T15:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-11-07T14:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Las Vegas",
  "circuito": "Circuito Urbano de Las Vegas",
  "local": "Las Vegas, Estados Unidos",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-11-18T21:30:00-03:00"
   },
   {
    "nome": "Treino livre 2",
    "quando": "2027-11-19T01:00:00-03:00"
   },
   {
    "nome": "Treino livre 3",
    "quando": "2027-11-19T21:30:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-11-20T01:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-11-21T01:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP do Catar",
  "circuito": "Circuito Internacional de Lusail",
  "local": "Lusail, Catar",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-12-03T10:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-12-03T14:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-12-04T11:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-12-04T15:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-12-05T13:00:00-03:00"
   }
  ]
 },
 {
  "gp": "GP de Abu Dhabi",
  "circuito": "Circuito Yas Marina",
  "local": "Abu Dhabi, Emirados Árabes Unidos",
  "sessoes": [
   {
    "nome": "Treino livre 1",
    "quando": "2027-12-10T06:30:00-03:00"
   },
   {
    "nome": "Classificação Sprint",
    "quando": "2027-12-10T10:30:00-03:00"
   },
   {
    "nome": "Corrida Sprint",
    "quando": "2027-12-11T07:00:00-03:00"
   },
   {
    "nome": "Classificação",
    "quando": "2027-12-11T11:00:00-03:00"
   },
   {
    "nome": "Corrida",
    "quando": "2027-12-12T10:00:00-03:00"
   }
  ]
 }
];

/* ---------- Classificação e calendário (Jolpica) ---------- */
let pilotos = [];
let equipes = [];
let temporadaComecou = false;

function pilotosZerados() {
  return PILOTOS_2027.map(([numero, nome, equipe, brasileiro]) => ({
    numero, nome, equipe, brasileiro: !!brasileiro, pontos: 0, vitorias: 0,
  }));
}
function equipesZeradas() {
  return EQUIPES_2027.map((nome) => ({ nome, pontos: 0, vitorias: 0 }));
}

const CHAVE_PONTOS = "f1-classificacao-" + TEMPORADA;
let semClassificacao = false; // a fonte falhou e não há cópia guardada
let classificacaoGuardada = ""; // data da cópia em uso, se houver

function lerCopia() {
  try { return JSON.parse(localStorage.getItem(CHAVE_PONTOS)); } catch (e) { return null; }
}
function guardarCopia() {
  try {
    localStorage.setItem(CHAVE_PONTOS, JSON.stringify({ quando: Date.now(), pilotos, equipes }));
  } catch (e) { /* sem armazenamento: segue sem cópia */ }
}
const primeiraCorridaPassou = () => Date.now() >
  new Date(CALENDARIO_2027[0].sessoes.find((s) => s.nome === "Corrida").quando).getTime() + 150 * 60000;

async function carregarPontos() {
  pilotos = pilotosZerados();
  equipes = equipesZeradas();
  try {
    const [p, e] = await Promise.all([
      pegarJSON(JOLPICA + "/" + TEMPORADA + "/driverStandings.json"),
      pegarJSON(JOLPICA + "/" + TEMPORADA + "/constructorStandings.json"),
    ]);
    const listaP = p.MRData.StandingsTable.StandingsLists[0]?.DriverStandings || [];
    const listaE = e.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings || [];
    if (listaP.length) {
      temporadaComecou = true;
      const numeroPorNome = {};
      for (const [numero, nome] of PILOTOS_2027) numeroPorNome[nome.split(" ").pop()] = numero;
      pilotos = listaP.map((d) => ({
        numero: numeroPorNome[d.Driver.familyName] || "",
        nome: d.Driver.givenName + " " + d.Driver.familyName,
        equipe: d.Constructors[0]?.name || "",
        brasileiro: d.Driver.nationality === "Brazilian",
        pontos: d.points, vitorias: d.wins,
      }));
    }
    if (listaE.length) {
      equipes = listaE.map((c) => ({
        nome: c.Constructor.name, pontos: c.points, vitorias: c.wins,
      }));
    }
    if (listaP.length && listaE.length) guardarCopia();
  } catch (err) {
    const copia = lerCopia();
    if (copia?.pilotos?.length && copia?.equipes?.length) {
      ({ pilotos, equipes } = copia);
      temporadaComecou = true;
      classificacaoGuardada = new Date(copia.quando).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
    } else if (primeiraCorridaPassou()) {
      semClassificacao = true;
    }
  }
  mostrarPilotos();
  if (temporadaComecou && pilotos.length) {
    const lider = pilotos[0];
    $("lider").innerHTML =
      "<h2>Líder do campeonato " + TEMPORADA + "</h2>" +
      '<p class="grande">' + esc(lider.nome) + "</p>" +
      "<p>" + esc(lider.equipe) + " · " + esc(lider.pontos) + " pontos · " +
      esc(lider.vitorias) + " vitórias</p>" + avisoCopia();
  } else if (semClassificacao) {
    $("lider").innerHTML = "<h2>Líder do campeonato " + TEMPORADA + "</h2>" + AVISO_SEM_CLASSIFICACAO;
  } else {
    $("lider").innerHTML =
      "<h2>Temporada " + TEMPORADA + " ainda não começou</h2>" +
      "<p>Todo mundo com zero ponto por enquanto.</p>" +
      "<p>Testes de pré-temporada: <strong>24 a 27 de fevereiro</strong>, no Bahrein.</p>" +
      "<p>Primeira corrida: <strong>GP do Bahrein, domingo, 14 de março, às 12h</strong> (Brasília).</p>" +
      '<p>Brasileiros no grid: <strong>Gabriel Bortoleto</strong>, Audi, número 5, e ' +
      '<strong>Rafael Câmara</strong>, Haas, número 50. <span class="selo-brasil">BRASIL</span></p>';
  }
}

const AVISO_SEM_CLASSIFICACAO =
  '<p class="erro">Não consegui carregar a classificação agora. Feche e abra o app daqui a pouco.</p>';
const avisoCopia = () => classificacaoGuardada
  ? '<p class="sub">Sem conexão com a fonte. Dados guardados em ' + esc(classificacaoGuardada) + ".</p>"
  : "";

function mostrarPilotos() {
  $("btn-pilotos").classList.add("ativo");
  $("btn-equipes").classList.remove("ativo");
  if (semClassificacao) { $("tabela-pontos").innerHTML = AVISO_SEM_CLASSIFICACAO; return; }
  let html = "<p class=\"sub\">" + (temporadaComecou
    ? "Classificação de " + TEMPORADA + "."
    : "Pilotos e equipes de " + TEMPORADA + ". A temporada ainda não começou, todo mundo com zero ponto.") + "</p>";
  html += "<table><tr><th>Nº</th><th>Piloto</th><th>Equipe</th><th>Pontos</th></tr>";
  for (const d of pilotos) {
    html += '<tr class="' + (d.brasileiro ? "brasileiro" : "") + '">' +
      "<td>" + esc(d.numero) + "</td>" +
      "<td>" + esc(d.nome) + (d.brasileiro ? ' <span class="selo-brasil">BRASIL</span>' : "") + "</td>" +
      "<td>" + esc(d.equipe) + "</td>" +
      "<td><strong>" + esc(d.pontos) + "</strong></td></tr>";
  }
  $("tabela-pontos").innerHTML = avisoCopia() + html + "</table>";
}

function mostrarEquipes() {
  $("btn-equipes").classList.add("ativo");
  $("btn-pilotos").classList.remove("ativo");
  if (semClassificacao) { $("tabela-pontos").innerHTML = AVISO_SEM_CLASSIFICACAO; return; }
  let html = "<p class=\"sub\">" + (temporadaComecou
    ? "Equipes de " + TEMPORADA + "."
    : "Equipes de " + TEMPORADA + ". A temporada ainda não começou, todo mundo com zero ponto.") + "</p>";
  html += "<table><tr><th>Equipe</th><th>Pontos</th><th>Vitórias</th></tr>";
  for (const c of equipes) {
    const haas = c.nome.startsWith("Haas"), audi = c.nome.startsWith("Audi");
    const brasileira = haas || audi;
    html += '<tr class="' + (brasileira ? "brasileiro" : "") + '">' +
      "<td>" + esc(c.nome) + (audi ? " (Bortoleto)" : haas ? " (Câmara)" : "") + "</td>" +
      "<td><strong>" + esc(c.pontos) + "</strong></td>" +
      "<td>" + esc(c.vitorias) + "</td></tr>";
  }
  $("tabela-pontos").innerHTML = avisoCopia() + html + "</table>";
}

$("btn-pilotos").addEventListener("click", mostrarPilotos);
$("btn-equipes").addEventListener("click", mostrarEquipes);

function dataHoraBR(quando) {
  return quando.toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long", day: "2-digit", month: "long",
    hour: "2-digit", minute: "2-digit",
  });
}

function carregarCalendario() {
  const agora = new Date();
  let html = "<p class=\"sub\">Calendário confirmado de " + TEMPORADA +
    ": 24 GPs, com treinos, sprints, classificações e corridas. " +
    "Horários de Brasília. Testes de pré-temporada de 24 a 27 de fevereiro, no Bahrein.</p>";
  let proximaCorrida = null;
  let proximaSessao = null;
  for (const gp of CALENDARIO_2027) {
    const corrida = gp.sessoes.find((x) => x.nome.startsWith("Corrida") && !x.nome.includes("Sprint"));
    const quandoCorrida = new Date(corrida.quando);
    // Só vira passada 2h30 depois da largada.
    const passada = quandoCorrida.getTime() + 150 * 60000 < agora.getTime();
    if (!passada && !proximaCorrida) proximaCorrida = { gp, quandoCorrida };
    for (const sessao of gp.sessoes) {
      const q = new Date(sessao.quando);
      if (q >= agora && !proximaSessao) proximaSessao = { gp, sessao, quando: q };
    }
    const ehBrasil = gp.gp === "GP de São Paulo";
    html += '<div class="corrida' + (passada ? " passada" : "") + (ehBrasil ? " brasil" : "") + '">' +
      '<div class="nome">' + esc(gp.gp) + (ehBrasil ? ' <span class="selo-brasil">BRASIL</span>' : "") + "</div>" +
      "<div>" + esc(gp.circuito) + " · " + esc(gp.local) + "</div>" +
      '<div class="quando">Corrida: ' + esc(dataHoraBR(quandoCorrida)) + " (Brasília)</div>" +
      "<details><summary>Ver todos os horários</summary>" +
      '<ul class="sessoes">' +
      gp.sessoes.map((sessao) =>
        "<li><strong>" + esc(sessao.nome) + "</strong>: " +
        esc(dataHoraBR(new Date(sessao.quando))) + "</li>").join("") +
      "</ul></details></div>";
  }
  $("lista-calendario").innerHTML = html;
  if (proximaCorrida) {
    const dias = Math.ceil((proximaCorrida.quandoCorrida - agora) / 86400000);
    $("proxima-corrida").innerHTML =
      "<h2>Próxima corrida</h2>" +
      '<p class="grande">' + esc(proximaCorrida.gp.gp) + "</p>" +
      "<p>" + esc(proximaCorrida.gp.circuito) + " · " + esc(proximaCorrida.gp.local) + "</p>" +
      "<p>" + esc(dataHoraBR(proximaCorrida.quandoCorrida)) + " (horário de Brasília)</p>" +
      "<p>" + (dias > 0 ? "Faltam cerca de " + dias + (dias > 1 ? " dias." : " dia.") : "<strong>Corrida acontecendo agora.</strong>") + "</p>" +
      (proximaSessao && proximaSessao.quando < proximaCorrida.quandoCorrida
        ? "<p>Antes dela: <strong>" + esc(proximaSessao.sessao.nome) + "</strong>, " +
          esc(dataHoraBR(proximaSessao.quando)) + ".</p>"
        : "");
  } else {
    $("proxima-corrida").innerHTML = "<h2>Temporada encerrada</h2><p>A próxima temporada aparece aqui quando o calendário sair.</p>";
  }
}

/* ---------- Ao vivo / última sessão (OpenF1) ---------- */
let sessao = null;
let pilotosSessao = {};
let pontosPista = [];
let janelaFim = null;
let janelaInicio = null;
let ordemNumeros = [];
let pilotoEscolhido = null;
let telemetriaPorPiloto = {};
let localizacaoPorPiloto = {};
let carregandoAoVivo = false;
let avisoAbertura = "";
const DURACAO_REPLAY = 120;
const replay = { tempo: 0, tocando: false, velocidade: 1, raf: null, ultimoTs: null };
const cacheOpenF1 = new Map();

function pegarOpenF1(caminho) {
  if (!cacheOpenF1.has(caminho)) {
    cacheOpenF1.set(caminho, pegarJSON(OPENF1 + caminho).catch((e) => {
      cacheOpenF1.delete(caminho);
      throw e;
    }));
  }
  return cacheOpenF1.get(caminho);
}

const ehBrasileiro = (d) =>
  d && (d.country_code === "BRA" || d.name_acronym === "BOR" || d.name_acronym === "CAM");

async function carregarAoVivo() {
  if (sessao || carregandoAoVivo) return;
  carregandoAoVivo = true;
  $("sessao-info").innerHTML = "<p>Carregando a última sessão…</p>";
  $("ordem").innerHTML = "<p>Carregando posições…</p>";
  try {
    const sessoes = await pegarOpenF1("/sessions?session_key=latest");
    sessao = sessoes[0];
    if (!sessao) throw new Error("sem sessão");
    const nomeSessao = { Race: "Corrida", Qualifying: "Classificação", Sprint: "Corrida sprint" }[sessao.session_name] || sessao.session_name;
    $("sessao-info").innerHTML =
      "<h2>Última sessão</h2>" +
      '<p class="grande">' + esc(sessao.country_name) + " · " + esc(nomeSessao) + "</p>" +
      "<p>" + esc(sessao.circuit_short_name) + " · " +
      esc(new Date(sessao.date_start).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })) + "</p>" +
      "<p>Replay dos 2 minutos finais. Dados gratuitos da OpenF1: chegam cerca de 30 minutos depois do fim da sessão. " +
      "Ao vivo de verdade é o plano pago deles.</p>";

    const lista = await pegarOpenF1("/drivers?session_key=" + sessao.session_key);
    for (const d of lista) pilotosSessao[d.driver_number] = d;

    await carregarOrdem();
    // Um pedido de telemetria e um de localização, todos os pilotos juntos.
    // Se um falhar, o resto da aba continua de pé.
    await carregarTelemetriaEMapa();
    const bor = Object.values(pilotosSessao).find((d) => d.name_acronym === "BOR");
    const inicial = bor ? bor.driver_number : ordemNumeros[0];
    if (bor && !falhouTelemetria && pilotoParado(bor.driver_number)) {
      avisoAbertura = "Gabriel Bortoleto estava parado nos minutos finais desta sessão. " +
        "A telemetria dele aparece zerada. Toque em outro piloto ou num carro do mapa para ver quem estava andando.";
    }
    escolherPiloto(inicial, false);
    iniciarReplay();
    // Clima e direção de prova depois do principal, sem travar a aba.
    carregarClima().catch(() => { $("clima").innerHTML = "<p>Clima indisponível nesta sessão.</p>"; });
    carregarDirecao().catch(() => { $("direcao").innerHTML = "<p>Mensagens indisponíveis nesta sessão.</p>"; });
  } catch (err) {
    sessao = null;
    $("sessao-info").innerHTML =
      '<p class="erro">Não consegui carregar a sessão agora. ' +
      "Se houver corrida acontecendo, o dado gratuito libera cerca de 30 minutos depois do fim.</p>" +
      '<p><button id="btn-tentar">Tentar de novo</button></p>';
    $("ordem").innerHTML = "<p>Sem posições por enquanto.</p>";
    const btn = $("btn-tentar");
    if (btn) btn.addEventListener("click", carregarAoVivo);
  } finally {
    carregandoAoVivo = false;
  }
}

let falhouTelemetria = false;

async function carregarTelemetriaEMapa() {
  const [tele, local] = await Promise.allSettled([carregarTelemetria(), carregarLocalizacao()]);
  falhouTelemetria = tele.status === "rejected";
  if (falhouTelemetria) telemetriaPorPiloto = {};
  if (local.status === "rejected") localizacaoPorPiloto = {};
  escalaPista = null;
  prepararPista();
  const falhou = falhouTelemetria || local.status === "rejected";
  $("btn-tentar-dados")?.remove();
  if (!falhou) return;
  $("pista-info").insertAdjacentHTML("afterend",
    '<p id="btn-tentar-dados"><button type="button">Carregar mapa e telemetria de novo</button></p>');
  $("btn-tentar-dados").addEventListener("click", async (ev) => {
    ev.target.disabled = true;
    await carregarTelemetriaEMapa();
    $("telemetria").dataset.piloto = "";
    atualizarTelemetria();
  });
}

function formatarDiferenca(g, casas) {
  if (g == null || g === "") return "sem diferença";
  const numero = Number(g);
  if (Number.isFinite(numero)) return "+" + numero.toFixed(casas ?? 3).replace(".", ",") + "s";
  const voltas = String(g).match(/(\d+)\s*LAP/i);
  if (voltas) return voltas[1] === "1" ? "1 volta atrás" : voltas[1] + " voltas atrás";
  return "sem diferença";
}

function formatarVolta(seg) {
  if (!seg || !Number.isFinite(seg)) return "sem tempo";
  const min = Math.floor(seg / 60);
  const resto = seg - min * 60;
  return min + ":" + resto.toFixed(3).padStart(6, "0").replace(".", ",");
}

const PNEUS = { SOFT: "Macio", MEDIUM: "Médio", HARD: "Duro", INTERMEDIATE: "Intermediário", WET: "Chuva" };

async function carregarOrdem() {
  const k = sessao.session_key;
  const posicoes = await pegarOpenF1("/position?session_key=" + k);
  const ultimoDado = posicoes.reduce((m, p) => Math.max(m, new Date(p.date).getTime()), 0);
  const fimReal = ultimoDado ? new Date(ultimoDado) : new Date(sessao.date_end);
  janelaFim = new Date(fimReal.getTime() - 3 * 60000);
  janelaInicio = new Date(janelaFim.getTime() - DURACAO_REPLAY * 1000);

  const intervalos = await pegarOpenF1(
    "/intervals?session_key=" + k + "&date%3E" + new Date(fimReal.getTime() - 3 * 60000).toISOString()
  ).catch(() => []);
  const stints = await pegarOpenF1("/stints?session_key=" + k).catch(() => []);
  const paradas = await pegarOpenF1("/pit?session_key=" + k).catch(() => []);
  const voltas = await pegarOpenF1("/laps?session_key=" + k).catch(() => []);

  const ultima = {}, gap = {}, ultimoStint = {}, qtdParadas = {}, ultimaVolta = {}, melhorVolta = {};
  for (const p of posicoes) ultima[p.driver_number] = p;
  for (const i of intervalos) gap[i.driver_number] = i;
  for (const s of stints) {
    if (!ultimoStint[s.driver_number] || s.stint_number > ultimoStint[s.driver_number].stint_number)
      ultimoStint[s.driver_number] = s;
  }
  for (const p of paradas) qtdParadas[p.driver_number] = (qtdParadas[p.driver_number] || 0) + 1;
  for (const v of voltas) {
    if (!v.lap_duration) continue;
    if (!ultimaVolta[v.driver_number] || v.lap_number > ultimaVolta[v.driver_number].lap_number)
      ultimaVolta[v.driver_number] = v;
    if (!melhorVolta[v.driver_number] || v.lap_duration < melhorVolta[v.driver_number].lap_duration)
      melhorVolta[v.driver_number] = v;
  }

  const ordem = Object.values(ultima).sort((a, b) => a.position - b.position);
  ordemNumeros = ordem.map((p) => p.driver_number);
  let html = "";
  for (const p of ordem) {
    const d = pilotosSessao[p.driver_number] || {};
    const g = gap[p.driver_number] || {};
    const st = ultimoStint[p.driver_number];
    const voltasPneu = st ? (st.lap_end - st.lap_start + 1 + (st.tyre_age_at_start || 0)) : null;
    const brasileiro = ehBrasileiro(d);
    html += '<button type="button" class="piloto-linha' + (brasileiro ? " brasileiro" : "") +
      '" data-numero="' + esc(p.driver_number) + '">' +
      '<span class="pos">' + esc(p.position) + "º</span>" +
      '<span class="quem"><strong>' + esc(d.name_acronym || p.driver_number) + "</strong> " +
      esc(d.full_name || "") + (brasileiro ? ' <span class="selo-brasil">BRASIL</span>' : "") +
      "<small>" + esc(d.team_name || "") + "</small></span>" +
      '<span class="detalhes">' +
      "<span>Pneu <strong>" + esc(st ? (PNEUS[st.compound] || st.compound) : "sem dado") +
      (voltasPneu != null ? " · " + voltasPneu + " voltas" : "") + "</strong></span>" +
      "<span>Paradas <strong>" + (qtdParadas[p.driver_number] || 0) + "</strong></span>" +
      "<span>Última volta <strong>" + formatarVolta(ultimaVolta[p.driver_number]?.lap_duration) + "</strong></span>" +
      "<span>Melhor volta <strong>" + formatarVolta(melhorVolta[p.driver_number]?.lap_duration) + "</strong></span>" +
      "<span>Diferença <strong>" + (p.position === 1 ? "líder" : formatarDiferenca(g.gap_to_leader)) + "</strong></span>" +
      "<span>Intervalo <strong>" + (p.position === 1 ? "líder" : formatarDiferenca(g.interval)) + "</strong></span>" +
      "</span></button>";
  }
  $("ordem").innerHTML = html || "<p>Sem posições por enquanto.</p>";
  document.querySelectorAll("#ordem .piloto-linha").forEach((el) => {
    el.addEventListener("click", () => escolherPiloto(Number(el.dataset.numero), true));
  });
}

async function carregarTelemetria() {
  const dados = await pegarOpenF1(
    "/car_data?session_key=" + sessao.session_key +
    "&date%3E" + janelaInicio.toISOString() + "&date%3C" + janelaFim.toISOString());
  telemetriaPorPiloto = {};
  for (const x of dados) {
    x._t = (new Date(x.date).getTime() - janelaInicio.getTime()) / 1000;
    (telemetriaPorPiloto[x.driver_number] ||= []).push(x);
  }
  for (const lista of Object.values(telemetriaPorPiloto)) lista.sort((a, b) => a._t - b._t);
}

async function carregarLocalizacao() {
  const dados = await pegarOpenF1(
    "/location?session_key=" + sessao.session_key +
    "&date%3E" + janelaInicio.toISOString() + "&date%3C" + janelaFim.toISOString());
  localizacaoPorPiloto = {};
  for (const x of dados) {
    if (!x.x && !x.y) continue;
    x._t = (new Date(x.date).getTime() - janelaInicio.getTime()) / 1000;
    (localizacaoPorPiloto[x.driver_number] ||= []).push(x);
  }
  for (const lista of Object.values(localizacaoPorPiloto)) lista.sort((a, b) => a._t - b._t);
}

function pilotoParado(numero) {
  const dados = telemetriaPorPiloto[numero] || [];
  return !dados.length || Math.max(...dados.map((x) => x.speed || 0)) === 0;
}

function noInstante(lista, tempo) {
  if (!lista || !lista.length) return null;
  let lo = 0, hi = lista.length - 1, achado = lista[0];
  while (lo <= hi) {
    const meio = (lo + hi) >> 1;
    if (lista[meio]._t <= tempo) { achado = lista[meio]; lo = meio + 1; }
    else hi = meio - 1;
  }
  return achado;
}

function posicaoNoInstante(lista, tempo) {
  const a = noInstante(lista, tempo);
  if (!a) return null;
  const i = lista.indexOf(a);
  const b = lista[i + 1];
  if (!b || b._t === a._t) return { x: a.x, y: a.y };
  const f = Math.min(1, Math.max(0, (tempo - a._t) / (b._t - a._t)));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

function escolherPiloto(numero, manual) {
  pilotoEscolhido = numero;
  document.querySelectorAll("#ordem .piloto-linha").forEach((el) => {
    const sel = Number(el.dataset.numero) === numero;
    el.classList.toggle("selecionado", sel);
    el.setAttribute("aria-pressed", sel ? "true" : "false");
  });
  atualizarTelemetria();
  desenharPista();
  if (manual) $("telemetria").scrollIntoView({ behavior: "smooth", block: "center" });
}

function atualizarTelemetria() {
  const numero = pilotoEscolhido;
  if (numero == null) return;
  const d = pilotosSessao[numero] || {};
  const dados = telemetriaPorPiloto[numero] || [];
  const atualBruto = noInstante(dados, replay.tempo);
  const atual = pilotoParado(numero) ? null : atualBruto;
  const parado = pilotoParado(numero);
  const brasileiro = ehBrasileiro(d);
  const aviso = falhouTelemetria
    ? '<p class="erro">Não consegui carregar a telemetria agora.</p>'
    : parado
    ? '<p class="erro">' + esc(avisoAbertura && d.name_acronym === "BOR" ? avisoAbertura :
      (d.full_name || "Este piloto") + " estava parado ou sem telemetria nos minutos finais. Toque em outro piloto ou num carro do mapa.") + "</p>"
    : "";
  const caixa = $("telemetria");
  if (caixa.dataset.piloto !== String(numero)) {
    caixa.dataset.piloto = String(numero);
    $("telemetria").innerHTML =
      aviso +
      '<p class="tele-nome">' + esc(d.name_acronym || numero) + " · " + esc(d.full_name || "") +
      (brasileiro ? ' <span class="selo-brasil">BRASIL</span>' : "") + "</p>" +
      "<p>" + esc(d.team_name || "") + " · telemetria no instante do replay (" +
      '<span class="tele-tempo"></span>:</p>' +
      '<div class="tele-grade"></div>' +
      '<p class="sub">Velocidade nos 2 minutos. A linha amarela marca o instante do replay.</p>' +
      '<canvas id="grafico-velocidade" width="700" height="180" aria-label="Gráfico da velocidade do piloto escolhido"></canvas>';
  }
  caixa.querySelector(".tele-tempo").textContent = Math.floor(replay.tempo) + "s de " + DURACAO_REPLAY + "s";
  caixa.querySelector(".tele-grade").innerHTML =
    "<div><span>Velocidade</span><strong>" + (atual ? Math.round(atual.speed || 0) : 0) + " km/h</strong></div>" +
    "<div><span>Marcha</span><strong>" + (atual ? (atual.n_gear ?? 0) : 0) + "</strong></div>" +
    "<div><span>Giro</span><strong>" + (atual ? ((atual.rpm || 0) / 1000).toFixed(1).replace(".", ",") : "0,0") + " mil rpm</strong></div>" +
    "<div><span>Acelerador</span><strong>" + (atual ? Math.min(100, Math.round(atual.throttle || 0)) : 0) + "%</strong></div>" +
    '<div><span>Freio</span><strong class="' + (atual && atual.brake ? "freando" : "") + '">' +
    (atual && atual.brake ? "FREANDO" : "solto") + "</strong></div>";
  desenharGrafico(dados);
}

function desenharGrafico(dados) {
  const canvas = $("grafico-velocidade");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height, margem = 34;
  c.clearRect(0, 0, W, H);
  c.fillStyle = "#0a0d10";
  c.fillRect(0, 0, W, H);
  const velMax = Math.max(100, ...dados.map((x) => x.speed || 0));
  const px = (t) => margem + (t / DURACAO_REPLAY) * (W - margem * 2);
  const py = (v) => H - 26 - (v / velMax) * (H - 52);
  c.strokeStyle = "#2c3540";
  c.lineWidth = 1;
  for (const v of [0, velMax / 2, velMax]) {
    c.beginPath(); c.moveTo(margem, py(v)); c.lineTo(W - margem, py(v)); c.stroke();
    c.fillStyle = "#b9c2cc"; c.font = "16px system-ui";
    c.fillText(Math.round(v) + "", 2, py(v) + 5);
  }
  c.beginPath();
  dados.forEach((x, i) => {
    const X = px(Math.min(DURACAO_REPLAY, Math.max(0, x._t))), Y = py(x.speed || 0);
    if (i === 0) c.moveTo(X, Y); else c.lineTo(X, Y);
  });
  c.strokeStyle = "#2fbf71"; c.lineWidth = 3; c.stroke();
  c.beginPath();
  c.moveTo(px(replay.tempo), 8); c.lineTo(px(replay.tempo), H - 26);
  c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.stroke();
  const atual = noInstante(dados, replay.tempo);
  if (atual) {
    c.beginPath();
    c.arc(px(replay.tempo), py(atual.speed || 0), 7, 0, Math.PI * 2);
    c.fillStyle = "#ffd23f"; c.fill();
  }
  c.fillStyle = "#b9c2cc"; c.font = "16px system-ui";
  c.fillText("0s", margem, H - 6);
  c.fillText(DURACAO_REPLAY + "s", W - margem - 34, H - 6);
}

/* ---------- Mapa e replay ---------- */
let escalaPista = null;
let carrosDesenhados = [];

function prepararPista() {
  const listas = Object.values(localizacaoPorPiloto).filter((l) => l.length > 10);
  if (!listas.length) {
    $("pista-info").textContent = "Mapa da pista indisponível nesta sessão. A ordem e a telemetria continuam abaixo.";
    return;
  }
  const base = listas.reduce((a, b) => (a.length > b.length ? a : b));
  pontosPista = base.filter((_, i) => i % 3 === 0);
  const canvas = $("pista");
  const xs = pontosPista.map((p) => p.x), ys = pontosPista.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const margem = 44;
  const escala = Math.min(
    (canvas.width - margem * 2) / (maxX - minX || 1),
    (canvas.height - margem * 2) / (maxY - minY || 1));
  escalaPista = {
    px: (x) => margem + (x - minX) * escala,
    py: (y) => canvas.height - margem - (y - minY) * escala,
  };
  $("pista-info").textContent = "Mapa da pista com os carros se movendo no replay. Toque num carro para ver a telemetria dele.";
  desenharPista();
}

function desenharPista() {
  const canvas = $("pista");
  if (!canvas || !escalaPista) return;
  const c = canvas.getContext("2d");
  const { px, py } = escalaPista;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.beginPath();
  pontosPista.forEach((p, i) => {
    if (i === 0) c.moveTo(px(p.x), py(p.y)); else c.lineTo(px(p.x), py(p.y));
  });
  c.closePath();
  c.strokeStyle = "#5a6672"; c.lineWidth = 16; c.lineJoin = "round"; c.stroke();
  c.strokeStyle = "#e8edf1"; c.lineWidth = 2; c.stroke();

  carrosDesenhados = [];
  for (const [numeroTxt, lista] of Object.entries(localizacaoPorPiloto)) {
    const numero = Number(numeroTxt);
    const pos = posicaoNoInstante(lista, replay.tempo);
    if (!pos) continue;
    const d = pilotosSessao[numero] || {};
    const brasileiro = ehBrasileiro(d);
    const escolhido = numero === pilotoEscolhido;
    const X = px(pos.x), Y = py(pos.y);
    carrosDesenhados.push({ numero, x: X, y: Y });
    c.beginPath();
    c.arc(X, Y, escolhido ? 16 : brasileiro ? 13 : 10, 0, Math.PI * 2);
    c.fillStyle = brasileiro ? "#2fbf71" : "#" + (d.team_colour || "ffd23f");
    c.fill();
    c.strokeStyle = escolhido ? "#ffd23f" : "#101418";
    c.lineWidth = escolhido ? 5 : 2;
    c.stroke();
    c.fillStyle = "#f4f6f8";
    c.font = "bold 15px system-ui";
    c.fillText(d.name_acronym || String(numero), X + 15, Y + 5);
  }
}

$("pista").addEventListener("click", (ev) => {
  const canvas = $("pista");
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * (canvas.width / r.width);
  const y = (ev.clientY - r.top) * (canvas.height / r.height);
  let melhor = null, menorDist = 46;
  for (const carro of carrosDesenhados) {
    const dist = Math.hypot(carro.x - x, carro.y - y);
    if (dist < menorDist) { menorDist = dist; melhor = carro; }
  }
  if (melhor) escolherPiloto(melhor.numero, false);
});

function atualizarControles() {
  $("btn-replay").textContent = replay.tocando ? "⏸ Pausar" : "▶ Reproduzir";
  $("btn-velocidade").textContent = "Velocidade " + replay.velocidade + "x";
  $("progresso-replay").value = replay.tempo;
  $("tempo-replay").textContent = Math.floor(replay.tempo) + "s de " + DURACAO_REPLAY + "s";
}

function passoReplay(ts) {
  if (!replay.tocando) return;
  if (replay.ultimoTs != null) {
    replay.tempo += ((ts - replay.ultimoTs) / 1000) * replay.velocidade;
    if (replay.tempo >= DURACAO_REPLAY) {
      replay.tempo = DURACAO_REPLAY;
      replay.tocando = false;
    }
  }
  replay.ultimoTs = ts;
  desenharPista();
  atualizarTelemetria();
  atualizarControles();
  if (replay.tocando) replay.raf = requestAnimationFrame(passoReplay);
}

function iniciarReplay() {
  replay.tempo = 0;
  replay.tocando = true;
  replay.ultimoTs = null;
  cancelAnimationFrame(replay.raf);
  atualizarControles();
  replay.raf = requestAnimationFrame(passoReplay);
}

$("btn-replay").addEventListener("click", () => {
  if (!sessao) return;
  if (replay.tempo >= DURACAO_REPLAY && !replay.tocando) replay.tempo = 0;
  replay.tocando = !replay.tocando;
  replay.ultimoTs = null;
  atualizarControles();
  if (replay.tocando) replay.raf = requestAnimationFrame(passoReplay);
});

$("btn-reiniciar").addEventListener("click", () => {
  if (!sessao) return;
  iniciarReplay();
});

$("btn-velocidade").addEventListener("click", () => {
  replay.velocidade = replay.velocidade === 1 ? 2 : 1;
  atualizarControles();
});

$("progresso-replay").addEventListener("input", (ev) => {
  replay.tempo = Number(ev.target.value);
  desenharPista();
  atualizarTelemetria();
  atualizarControles();
});

/* ---------- Clima e direção de prova ---------- */
async function carregarClima() {
  const dados = await pegarOpenF1("/weather?session_key=" + sessao.session_key);
  if (!dados.length) throw new Error("sem clima");
  const w = dados[dados.length - 1];
  const ventoKmh = Math.round((w.wind_speed || 0) * 3.6);
  $("clima").innerHTML =
    '<div class="tele-grade">' +
    "<div><span>Ar</span><strong>" + String(w.air_temperature).replace(".", ",") + " °C</strong></div>" +
    "<div><span>Pista</span><strong>" + String(w.track_temperature).replace(".", ",") + " °C</strong></div>" +
    "<div><span>Umidade</span><strong>" + Math.round(w.humidity) + "%</strong></div>" +
    "<div><span>Vento</span><strong>" + ventoKmh + " km/h</strong></div>" +
    "<div><span>Chuva</span><strong>" + (w.rainfall ? "chovendo" : "sem chuva") + "</strong></div>" +
    "</div>";
}

function traduzirMensagem(m) {
  const txt = (m.message || "").toUpperCase();
  const carro = txt.match(/CAR (\d+) \(([A-Z]{3})\)/);
  const quem = carro ? "carro " + carro[1] + " (" + carro[2] + ")" : "";
  if (/CHEQUERED FLAG|SESSION FINISHED|SESSION ENDED/.test(txt)) return "Sessão terminou. Bandeira quadriculada.";
  if (/SESSION STARTED|GREEN LIGHT/.test(txt)) return "Sessão começou.";
  if (/VIRTUAL SAFETY CAR/.test(txt)) return /ENDING|IN THIS LAP/.test(txt) ? "Safety car virtual terminando." : "Safety car virtual na pista.";
  if (/SAFETY CAR/.test(txt)) return /IN THIS LAP|ENDING/.test(txt) ? "Safety car recolhendo nesta volta." : "Safety car na pista.";
  if (/RED FLAG/.test(txt)) return "Bandeira vermelha. Sessão interrompida.";
  if (/BLACK AND WHITE FLAG/.test(txt)) return "Bandeira preta e branca para o " + quem + (txt.includes("TRACK LIMITS") ? ", por limites de pista." : ".");
  if (/YELLOW FLAG/.test(txt)) return "Bandeira amarela" + (m.sector ? " no setor " + m.sector : "") + ".";
  if (/GREEN FLAG|CLEAR/.test(txt)) return "Pista liberada. Bandeira verde.";
  if (/BLUE FLAG/.test(txt)) return "Bandeira azul para o " + quem + ".";
  if (/DELETED/.test(txt)) return "Tempo de volta apagado do " + quem + (txt.includes("TRACK LIMITS") ? ", por limites de pista." : ".");
  if (/PENALTY/.test(txt)) {
    const seg = txt.match(/(\d+)\s*SECOND/);
    return "Punição" + (seg ? " de " + seg[1] + " segundos" : "") + " para o " + quem + ".";
  }
  if (/NO FURTHER INVESTIGATION|NO FURTHER ACTION/.test(txt)) return "Sem punição para o " + quem + ". Caso encerrado.";
  if (/UNDER INVESTIGATION|NOTED/.test(txt)) return "Incidente com o " + quem + " em análise pela direção de prova.";
  if (/DRS ENABLED/.test(txt)) return "DRS liberado.";
  if (/DRS DISABLED/.test(txt)) return "DRS desligado.";
  if (/PIT LANE OPEN/.test(txt)) return "Box aberto.";
  if (/PIT LANE CLOSED/.test(txt)) return "Box fechado.";
  if (/TRACK LIMITS/.test(txt)) return "Limites de pista: " + quem + ".";
  return null;
}

async function carregarDirecao() {
  const dados = await pegarOpenF1("/race_control?session_key=" + sessao.session_key);
  const traduzidas = [];
  for (const m of dados) {
    const texto = traduzirMensagem(m);
    if (texto) traduzidas.push({ volta: m.lap_number, texto });
  }
  const vistas = new Set();
  const semRepetir = traduzidas.filter((m) => {
    const chave = m.volta + "|" + m.texto;
    if (vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
  const ultimas = semRepetir.slice(-12).reverse();
  $("direcao").innerHTML = ultimas.length
    ? ultimas.map((m) =>
        '<p class="mensagem-direcao">' +
        (m.volta ? "<strong>Volta " + esc(m.volta) + "</strong> · " : "") + esc(m.texto) + "</p>").join("")
    : "<p>Sem mensagens importantes nesta sessão.</p>";
}

window.carregarAoVivo = carregarAoVivo;

/* ---------- Início ---------- */
carregarPontos();
carregarCalendario();
