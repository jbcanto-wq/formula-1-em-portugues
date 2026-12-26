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

/* ---------- Classificação e calendário (Jolpica) ---------- */
let pilotos = [];
let equipes = [];

async function carregarPontos() {
  try {
    const [p, e] = await Promise.all([
      pegarJSON(JOLPICA + "/current/driverStandings.json"),
      pegarJSON(JOLPICA + "/current/constructorStandings.json"),
    ]);
    pilotos = p.MRData.StandingsTable.StandingsLists[0]?.DriverStandings || [];
    equipes = e.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings || [];
    mostrarPilotos();
    const lider = pilotos[0];
    if (lider) {
      $("lider").innerHTML =
        "<h2>Líder do campeonato</h2>" +
        '<p class="grande">' + esc(lider.Driver.givenName) + " " + esc(lider.Driver.familyName) + "</p>" +
        "<p>" + esc(lider.Constructors[0]?.name || "") + " · " + esc(lider.points) + " pontos · " +
        esc(lider.wins) + " vitórias</p>";
    }
  } catch (err) {
    $("tabela-pontos").innerHTML = '<p class="erro">Não consegui carregar a classificação agora. Tente de novo mais tarde.</p>';
    $("lider").innerHTML = '<p class="erro">Não consegui carregar o líder agora.</p>';
  }
}

function mostrarPilotos() {
  $("btn-pilotos").classList.add("ativo");
  $("btn-equipes").classList.remove("ativo");
  let html = "<table><tr><th>Pos</th><th>Piloto</th><th>Equipe</th><th>Pontos</th></tr>";
  for (const d of pilotos) {
    const brasileiro = d.Driver.nationality === "Brazilian";
    html += '<tr class="' + (brasileiro ? "brasileiro" : "") + '">' +
      "<td>" + esc(d.position) + "</td>" +
      "<td>" + esc(d.Driver.givenName) + " " + esc(d.Driver.familyName) + (brasileiro ? " 🇧🇷" : "") + "</td>" +
      "<td>" + esc(d.Constructors[0]?.name || "") + "</td>" +
      "<td><strong>" + esc(d.points) + "</strong></td></tr>";
  }
  $("tabela-pontos").innerHTML = html + "</table>";
}

function mostrarEquipes() {
  $("btn-equipes").classList.add("ativo");
  $("btn-pilotos").classList.remove("ativo");
  let html = "<table><tr><th>Pos</th><th>Equipe</th><th>Pontos</th><th>Vitórias</th></tr>";
  for (const c of equipes) {
    html += "<tr><td>" + esc(c.position) + "</td>" +
      "<td>" + esc(c.Constructor.name) + "</td>" +
      "<td><strong>" + esc(c.points) + "</strong></td>" +
      "<td>" + esc(c.wins) + "</td></tr>";
  }
  $("tabela-pontos").innerHTML = html + "</table>";
}

$("btn-pilotos").addEventListener("click", mostrarPilotos);
$("btn-equipes").addEventListener("click", mostrarEquipes);

async function carregarCalendario() {
  try {
    const dados = await pegarJSON(JOLPICA + "/current.json");
    const corridas = dados.MRData.RaceTable.Races || [];
    const agora = new Date();
    let html = "";
    let proxima = null;
    for (const c of corridas) {
      const quando = new Date(c.date + "T" + (c.time || "12:00:00Z"));
      const passada = quando < agora;
      if (!passada && !proxima) proxima = { c, quando };
      const dataBR = quando.toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        weekday: "long", day: "2-digit", month: "long",
        hour: "2-digit", minute: "2-digit",
      });
      html += '<div class="corrida' + (passada ? " passada" : "") + '">' +
        '<div class="nome">' + esc(c.raceName) + "</div>" +
        "<div>" + esc(c.Circuit.circuitName) + " · " + esc(c.Circuit.Location.locality) +
        ", " + esc(c.Circuit.Location.country) + "</div>" +
        '<div class="quando">' + esc(dataBR) + " (Brasília)</div></div>";
    }
    $("lista-calendario").innerHTML = html || "<p>Nenhuma corrida encontrada.</p>";
    if (proxima) {
      const dias = Math.ceil((proxima.quando - agora) / 86400000);
      $("proxima-corrida").innerHTML =
        "<h2>Próxima corrida</h2>" +
        '<p class="grande">' + esc(proxima.c.raceName) + "</p>" +
        "<p>" + esc(proxima.quando.toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          weekday: "long", day: "2-digit", month: "long",
          hour: "2-digit", minute: "2-digit",
        })) + " (horário de Brasília)</p>" +
        "<p>Faltam cerca de " + dias + " dias.</p>";
    } else {
      $("proxima-corrida").innerHTML = "<h2>Temporada encerrada</h2><p>A próxima temporada aparece aqui quando o calendário sair.</p>";
    }
  } catch (err) {
    $("lista-calendario").innerHTML = '<p class="erro">Não consegui carregar o calendário agora.</p>';
    $("proxima-corrida").innerHTML = '<p class="erro">Não consegui carregar a próxima corrida agora.</p>';
  }
}

/* ---------- Ao vivo / última sessão (OpenF1) ---------- */
let sessao = null;
let pilotosSessao = {};   // número -> dados do piloto
let pontosPista = [];     // contorno da pista desenhado dos pontos de posição
let replay = null;        // {quadros, indice, timer}
let janelaFim = null;     // fim real dos dados (date_end é só o horário programado)
let janelaInicio = null;  // 2 minutos de corrida perto do fim real
let ordemNumeros = [];
let telemetriaTodos = null; // promessa com a telemetria de todos, num pedido só

let carregandoAoVivo = false;

async function carregarAoVivo() {
  if (sessao || carregandoAoVivo) return; // já carregou ou está carregando
  carregandoAoVivo = true;
  $("sessao-info").innerHTML = "<p>Carregando a última sessão…</p>";
  $("ordem").innerHTML = "<p>Carregando posições…</p>";
  try {
    const sessoes = await pegarJSON(OPENF1 + "/sessions?session_key=latest");
    sessao = sessoes[0];
    if (!sessao) throw new Error("sem sessão");
    $("sessao-info").innerHTML =
      "<h2>Última sessão</h2>" +
      '<p class="grande">' + esc(sessao.country_name) + " · " + esc(sessao.session_name) + "</p>" +
      "<p>" + esc(sessao.circuit_short_name) + " · " +
      esc(new Date(sessao.date_start).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })) + "</p>" +
      "<p>Dados gratuitos da OpenF1: chegam cerca de 30 minutos depois do fim da sessão. " +
      "Ao vivo de verdade é o plano pago deles.</p>";

    const lista = await pegarJSON(OPENF1 + "/drivers?session_key=" + sessao.session_key);
    for (const d of lista) pilotosSessao[d.driver_number] = d;

    await carregarOrdem();
    // telemetria do brasileiro já aberta, sem precisar tocar
    const bor = Object.values(pilotosSessao).find((d) => d.name_acronym === "BOR");
    // espera a telemetria (com troca automática de piloto) antes do mapa,
    // para os pedidos do mapa não entrarem na frente dela na fila
    if (bor) await mostrarTelemetria(bor.driver_number);
    await carregarPista();
  } catch (err) {
    sessao = null; // permite tentar de novo tocando na aba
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

/* A OpenF1 manda a diferença como número de segundos, mas para quem
   tomou volta manda texto: "+1 LAP" ou "+2 LAPS". E para quem não
   terminou, manda null. Number("+1 LAP") vira NaN, por isso o
   tratamento aqui: nunca mostrar NaN na tela. */
function formatarDiferenca(g) {
  if (g == null || g === "") return "sem diferença";
  const numero = Number(g);
  if (Number.isFinite(numero)) return "+" + numero.toFixed(1).replace(".", ",") + "s";
  const voltas = String(g).match(/(\d+)\s*LAP/i);
  if (voltas) return voltas[1] === "1" ? "1 volta atrás" : voltas[1] + " voltas atrás";
  return "sem diferença";
}

async function carregarOrdem() {
  const posicoes = await pegarJSON(OPENF1 + "/position?session_key=" + sessao.session_key);
  /* O date_end da sessão é o horário programado, não o fim real:
     em Abu Dhabi a corrida acabou 28 minutos antes. Sem ancorar no
     último dado real, telemetria e mapa buscam uma janela vazia. */
  const ultimoDado = posicoes.reduce(
    (maior, p) => Math.max(maior, new Date(p.date).getTime()), 0);
  const fimReal = ultimoDado ? new Date(ultimoDado) : new Date(sessao.date_end);
  janelaFim = new Date(fimReal.getTime() - 3 * 60000);
  janelaInicio = new Date(janelaFim.getTime() - 2 * 60000);
  const intervalos = await pegarJSON(
    OPENF1 + "/intervals?session_key=" + sessao.session_key +
    "&date%3E" + new Date(fimReal.getTime() - 5 * 60000).toISOString()
  ).catch(() => []);
  // última posição conhecida de cada piloto
  const ultima = {};
  for (const p of posicoes) ultima[p.driver_number] = p;
  const gap = {};
  for (const i of intervalos) gap[i.driver_number] = i;

  const ordem = Object.values(ultima).sort((a, b) => a.position - b.position);
  ordemNumeros = ordem.map((p) => p.driver_number);
  let html = "<table><tr><th>Pos</th><th>Piloto</th><th>Equipe</th><th>Diferença</th></tr>";
  for (const p of ordem) {
    const d = pilotosSessao[p.driver_number] || {};
    const g = gap[p.driver_number]?.gap_to_leader;
    const brasileiro = (d.name_acronym || "") === "BOR" || d.country_code === "BRA";
    html += '<tr class="clicavel' + (brasileiro ? " brasileiro" : "") +
      '" data-numero="' + esc(p.driver_number) + '">' +
      "<td>" + esc(p.position) + "</td>" +
      "<td><strong>" + esc(d.name_acronym || p.driver_number) + "</strong> " +
      esc(d.full_name || "") + (brasileiro ? " 🇧🇷" : "") + "</td>" +
      "<td>" + esc(d.team_name || "") + "</td>" +
      "<td>" + (p.position === 1 ? "líder" : formatarDiferenca(g)) + "</td></tr>";
  }
  $("ordem").innerHTML = html + "</table>";
  document.querySelectorAll("#ordem tr.clicavel").forEach((tr) => {
    tr.addEventListener("click", () => mostrarTelemetria(Number(tr.dataset.numero), true));
  });
}

/* Um pedido só traz a telemetria de todos os pilotos na janela.
   Antes era um pedido por piloto, mais 22 pedidos do mapa: a fonte
   gratuita recusava por excesso e a telemetria falhava para todos.
   Com os dados guardados, tocar em qualquer piloto abre na hora. */
function carregarTelemetriaTodos() {
  if (!telemetriaTodos) {
    const fim = janelaFim || new Date(sessao.date_end);
    const inicio = janelaInicio || new Date(fim.getTime() - 2 * 60000);
    const url = OPENF1 + "/car_data?session_key=" + sessao.session_key +
      "&date%3E" + inicio.toISOString() + "&date%3C" + fim.toISOString();
    telemetriaTodos = pegarJSON(url).then((dados) => {
      const porPiloto = {};
      for (const x of dados) (porPiloto[x.driver_number] ||= []).push(x);
      return porPiloto;
    }).catch((err) => {
      telemetriaTodos = null; // permite o botão Tentar de novo buscar outra vez
      throw err;
    });
  }
  return telemetriaTodos;
}

async function buscarTelemetria(numero) {
  try {
    const porPiloto = await carregarTelemetriaTodos();
    const dados = porPiloto[numero] || [];
    if (!dados.length) return null;
    const velMax = Math.max(...dados.map((x) => x.speed || 0));
    if (velMax === 0) return null; // carro parado nesta janela
    return { dados, velMax };
  } catch (err) {
    return null;
  }
}

function marcarSelecionado(numero) {
  document.querySelectorAll("#ordem tr.clicavel").forEach((tr) => {
    const sel = Number(tr.dataset.numero) === numero;
    tr.classList.toggle("selecionado", sel);
    tr.setAttribute("aria-selected", sel ? "true" : "false");
  });
}

function desenharTelemetria(numero, resultado, aviso) {
  const d = pilotosSessao[numero] || {};
  marcarSelecionado(numero);
  const nome = d.full_name || ("Piloto " + numero);
  if (!resultado) {
    $("telemetria").innerHTML =
      '<p class="tele-nome">' + esc(nome) + "</p>" +
      "<p>" + esc(d.team_name || "") + "</p>" +
      '<p class="erro">Este piloto estava parado ou sem telemetria nos minutos finais da sessão.</p>' +
      "<p>Toque em outro nome da lista para ver a telemetria dele.</p>";
    return;
  }
  const dados = resultado.dados;
  const rpmMax = Math.max(...dados.map((x) => x.rpm || 0));
  const marchaMax = Math.max(...dados.map((x) => x.n_gear || 0));
  const ultimo = dados[dados.length - 1];
  $("telemetria").innerHTML =
    (aviso ? "<p>" + esc(aviso) + "</p>" : "") +
    '<p class="tele-nome">' + esc(nome) + "</p>" +
    "<p>" + esc(d.team_name || "") + " · telemetria só dele, nos 2 minutos finais:</p>" +
    '<div class="tele-grade">' +
    "<div><span>Velocidade máxima</span><strong>" + resultado.velMax + " km/h</strong></div>" +
    "<div><span>Giro máximo</span><strong>" + rpmMax.toLocaleString("pt-BR") + " rpm</strong></div>" +
    "<div><span>Marcha mais alta</span><strong>" + marchaMax + "</strong></div>" +
    "<div><span>Última velocidade</span><strong>" + esc(ultimo.speed) + " km/h</strong></div>" +
    "<div><span>Marcha</span><strong>" + esc(ultimo.n_gear) + "</strong></div>" +
    "<div><span>Acelerador</span><strong>" + esc(ultimo.throttle) + "%</strong></div>" +
    "<div><span>Freio</span><strong>" + (ultimo.brake ? "acionado" : "solto") + "</strong></div>" +
    "</div>";
}

async function mostrarTelemetria(numero, manual) {
  const escolhido = pilotosSessao[numero] || {};
  marcarSelecionado(numero);
  $("telemetria").innerHTML = "<p>Carregando telemetria de " + esc(escolhido.full_name || numero) + "…</p>";
  if (manual) $("telemetria").scrollIntoView({ behavior: "smooth", block: "center" });
  const resultado = await buscarTelemetria(numero);
  if (resultado || manual) {
    // Toque manual respeita a escolha, mesmo se o piloto estava parado.
    desenharTelemetria(numero, resultado, "");
    return;
  }
  /* Só na abertura: se o brasileiro estava parado, mostra o primeiro
     piloto com telemetria válida, começando pelo líder. */
  for (const candidato of ordemNumeros.filter((n) => n !== numero)) {
    const r = await buscarTelemetria(candidato);
    if (!r) continue;
    const aviso = (escolhido.full_name || "O piloto escolhido") +
      " estava parado ou sem telemetria nos minutos finais. Mostrando outro piloto. " +
      "Toque em qualquer nome da lista para ver a telemetria dele.";
    desenharTelemetria(candidato, r, aviso);
    return;
  }
  $("telemetria").innerHTML =
    '<p class="erro">Nenhum piloto tem telemetria nesta sessão agora.</p>' +
    '<p><button id="btn-tentar-telemetria">Tentar de novo</button></p>';
  const btn = $("btn-tentar-telemetria");
  if (btn) btn.addEventListener("click", () => mostrarTelemetria(numero, manual));
}

/* Desenha a pista a partir dos pontos de localização de um piloto
   e anima os carros nos minutos finais (replay). */
async function carregarPista() {
  const aviso = $("pista-info");
  if (aviso) aviso.textContent = "Carregando o mapa da pista… pode levar alguns segundos.";
  try {
    const fim = janelaFim || new Date(sessao.date_end);
    const inicio = janelaInicio || new Date(fim.getTime() - 2 * 60000);
    // um pedido só traz a localização de todos os carros
    const todosPontos = await pegarJSON(
      OPENF1 + "/location?session_key=" + sessao.session_key +
      "&date%3E" + inicio.toISOString() + "&date%3C" + fim.toISOString());
    const porPiloto = {};
    for (const pt of todosPontos) (porPiloto[pt.driver_number] ||= []).push(pt);
    const resultados = Object.entries(porPiloto)
      .map(([numero, pts]) => ({ numero: Number(numero), pts }));
    const comDados = resultados.filter((r) => r.pts.length > 10);
    if (!comDados.length) throw new Error("sem localização");

    // contorno: volta completa aproximada com os pontos do piloto com mais dados
    const base = comDados.reduce((a, b) => (a.pts.length > b.pts.length ? a : b));
    pontosPista = base.pts.filter((_, i) => i % 4 === 0);

    // quadros do replay: 1 quadro por segundo
    const quadros = [];
    for (let t = 0; t < 120; t += 1) {
      const instante = inicio.getTime() + t * 1000;
      const carros = [];
      for (const r of comDados) {
        let melhor = null;
        for (const p of r.pts) {
          const tp = new Date(p.date).getTime();
          if (tp <= instante) melhor = p; else break;
        }
        if (melhor) carros.push({ numero: r.numero, x: melhor.x, y: melhor.y });
      }
      quadros.push(carros);
    }
    replay = { quadros, indice: quadros.length - 1, timer: null };
    desenharPista(quadros[quadros.length - 1]);
    if (aviso) aviso.textContent = "Mapa da pista com os carros nos minutos finais. Toque em repetir para ver de novo.";
  } catch (err) {
    if (aviso) aviso.textContent = "Mapa da pista indisponível nesta sessão. A ordem e a telemetria continuam abaixo.";
    const c = $("pista").getContext("2d");
    c.fillStyle = "#b9c2cc";
    c.font = "22px system-ui";
    c.fillText("Mapa da pista indisponível nesta sessão.", 24, 60);
  }
}

function desenharPista(carros) {
  const canvas = $("pista");
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, canvas.width, canvas.height);
  if (!pontosPista.length) return;
  const xs = pontosPista.map((p) => p.x);
  const ys = pontosPista.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const margem = 40;
  const escala = Math.min(
    (canvas.width - margem * 2) / (maxX - minX || 1),
    (canvas.height - margem * 2) / (maxY - minY || 1)
  );
  const px = (x) => margem + (x - minX) * escala;
  const py = (y) => canvas.height - margem - (y - minY) * escala;

  c.beginPath();
  pontosPista.forEach((p, i) => {
    if (i === 0) c.moveTo(px(p.x), py(p.y));
    else c.lineTo(px(p.x), py(p.y));
  });
  c.closePath();
  c.strokeStyle = "#5a6672";
  c.lineWidth = 14;
  c.lineJoin = "round";
  c.stroke();
  c.strokeStyle = "#e8edf1";
  c.lineWidth = 2;
  c.stroke();

  for (const carro of carros) {
    const d = pilotosSessao[carro.numero] || {};
    const brasileiro = d.name_acronym === "BOR" || d.country_code === "BRA";
    c.beginPath();
    c.arc(px(carro.x), py(carro.y), brasileiro ? 13 : 10, 0, Math.PI * 2);
    c.fillStyle = brasileiro ? "#2fbf71" : "#" + (d.team_colour || "ffd23f");
    c.fill();
    c.strokeStyle = "#101418";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = "#f4f6f8";
    c.font = "bold 15px system-ui";
    c.fillText(d.name_acronym || String(carro.numero), px(carro.x) + 14, py(carro.y) + 5);
  }
}

$("btn-replay").addEventListener("click", () => {
  if (!replay) return;
  replay.indice = 0;
  $("btn-pausar").hidden = false;
  clearInterval(replay.timer);
  replay.timer = setInterval(() => {
    desenharPista(replay.quadros[replay.indice]);
    replay.indice += 1;
    if (replay.indice >= replay.quadros.length) {
      clearInterval(replay.timer);
      $("btn-pausar").hidden = true;
    }
  }, 120);
});

$("btn-pausar").addEventListener("click", () => {
  if (replay) clearInterval(replay.timer);
  $("btn-pausar").hidden = true;
});

window.carregarAoVivo = carregarAoVivo;

/* ---------- Início ---------- */
carregarPontos();
carregarCalendario();
