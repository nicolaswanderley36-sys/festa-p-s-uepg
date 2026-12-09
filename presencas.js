import { emuladores, firebaseConfig } from "./firebase-config.js";

const form = document.getElementById("form");
const campoNome = document.getElementById("nome");
const botao = form.querySelector("button[type=submit]");
const aviso = document.getElementById("aviso");
const secaoParticipantes = document.getElementById("participantes");
const lista = document.getElementById("lista");
const total = document.getElementById("total");

const classificacoes = new Map([
  ["vou", { texto: "VIP", ordem: 0 }],
  ["talvez", { texto: "NÃO MERECEDOR", ordem: 1 }],
  ["nao", { texto: "CABAÇO", ordem: 2 }],
]);
const linhas = new Map();
const nomeValido = nome => typeof nome === "string" && nome.length <= 30
  && nome.trim().length > 0 && !/[\x00-\x1f\x7f]/.test(nome);
const instanteDoRegistro = item => Number.isFinite(item.ts) ? item.ts : 0;

let app;
let sdkBanco;
let presencas;
let auth;
let sdkAuth;
let authPreparado;
let formAlterado = false;
let listaInicial = true;
let conectado = false;
let enviando = false;
let erroLista = "";
let avisoEnvio = "";

function atualizarAviso() {
  aviso.textContent = avisoEnvio || erroLista;
}

function coroa() {
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("width", "16");
  icon.setAttribute("height", "16");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  icon.classList.add("coroa");

  const path = document.createElementNS(ns, "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute("d", "M2 6l5 4 5-7 5 7 5-4-2.5 13h-15L2 6zm3 14h14v2H5z");
  icon.append(path);
  return icon;
}

function criarLinha() {
  const elemento = document.createElement("li");
  const rotuloNome = document.createElement("span");
  const rotuloStatus = document.createElement("span");
  elemento.append(rotuloNome, rotuloStatus);
  elemento.addEventListener("animationend", event => {
    if (event.target === elemento) elemento.classList.remove("presenca-entrada", "presenca-vip-entrada");
  });
  return { elemento, rotuloNome, rotuloStatus, status: null };
}

function desenhar(dados) {
  const pessoas = Object.entries(dados ?? {})
    .filter(([, item]) => item && nomeValido(item.nome) && classificacoes.has(item.status))
    .sort(([chaveA, a], [chaveB, b]) =>
      classificacoes.get(a.status).ordem - classificacoes.get(b.status).ordem
      || instanteDoRegistro(a) - instanteDoRegistro(b)
      || chaveA.localeCompare(chaveB));
  const chaves = new Set(pessoas.map(([chave]) => chave));
  for (const [chave, linha] of linhas) {
    if (!chaves.has(chave)) {
      linha.elemento.remove();
      linhas.delete(chave);
    }
  }

  let posicao = lista.firstElementChild;
  let confirmados = 0;
  for (const [chave, item] of pessoas) {
    let linha = linhas.get(chave);
    if (!linha) {
      linha = criarLinha();
      linhas.set(chave, linha);
    }
    if (linha.rotuloNome.textContent !== item.nome) linha.rotuloNome.textContent = item.nome;
    if (linha.status !== item.status) {
      const classe = item.status;
      linha.rotuloStatus.className = "presenca-status " + classe;
      linha.rotuloStatus.replaceChildren(classificacoes.get(classe).texto);
      if (classe === "vou") linha.rotuloStatus.prepend(coroa());
      if (!listaInicial && (!linha.status || classe === "vou")) {
        linha.elemento.classList.remove("presenca-entrada", "presenca-vip-entrada");
        linha.elemento.classList.add(classe === "vou" ? "presenca-vip-entrada" : "presenca-entrada");
      }
      linha.status = classe;
    }

    if (linha.elemento === posicao) posicao = posicao.nextElementSibling;
    else lista.insertBefore(linha.elemento, posicao);
    if (item.status === "vou") confirmados += 1;
  }

  total.textContent = confirmados + (confirmados === 1 ? " confirmado" : " confirmados");
  secaoParticipantes.hidden = pessoas.length === 0;
  listaInicial = false;
}

async function iniciarBanco() {
  try {
    const [sdkApp, database] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js"),
    ]);
    sdkBanco = database;
    app = sdkApp.initializeApp(firebaseConfig);
    const banco = sdkBanco.getDatabase(app);
    if (emuladores) sdkBanco.connectDatabaseEmulator(banco, emuladores.host, emuladores.banco);
    presencas = sdkBanco.ref(banco, "presencas");
    sdkBanco.onValue(sdkBanco.ref(banco, ".info/connected"), snapshot => {
      conectado = snapshot.val() === true;
      if (enviando && !conectado) {
        avisoEnvio = "Conexão perdida. Aguardando reconexão para concluir…";
        atualizarAviso();
      }
    });
    sdkBanco.onValue(presencas, snapshot => {
      erroLista = "";
      desenhar(snapshot.val());
      atualizarAviso();
    }, () => {
      erroLista = "Não consegui carregar a lista de participantes. Tente recarregar a página.";
      atualizarAviso();
    });
    if (firebaseConfig.apiKey) restaurarResposta();
  } catch {
    erroLista = "Não consegui conectar à lista de participantes. Tente recarregar a página.";
    atualizarAviso();
  }
}

function prepararAuth() {
  authPreparado ??= (async () => {
    sdkAuth = await import("https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js");
    auth = sdkAuth.getAuth(app);
    if (emuladores && !auth.emulatorConfig) {
      sdkAuth.connectAuthEmulator(auth, "http://" + emuladores.host + ":" + emuladores.autenticacao);
    }
    await auth.authStateReady();
  })().catch(erro => {
    authPreparado = null;
    throw erro;
  });
  return authPreparado;
}

async function restaurarResposta() {
  try {
    await prepararAuth();
    if (!auth.currentUser || formAlterado) return;
    const snapshot = await sdkBanco.get(sdkBanco.child(presencas, auth.currentUser.uid));
    const resposta = snapshot.val();
    if (resposta && !formAlterado && !campoNome.value && nomeValido(resposta.nome)
      && classificacoes.has(resposta.status)) {
      campoNome.value = resposta.nome;
      form.elements.status.value = resposta.status;
    }
  } catch {
    // O visitante ainda pode preencher o formulário e tentar enviar.
  }
}

function mensagemErro(codigo) {
  if (codigo === "auth/operation-not-allowed" || codigo === "auth/invalid-api-key"
    || codigo === "auth/configuration-not-found") {
    return "As confirmações estão indisponíveis. A autenticação do Firebase precisa ser configurada.";
  }
  if (codigo === "PERMISSION_DENIED" || codigo === "permission_denied") {
    return "O banco não autorizou o registro. Tente recarregar a página.";
  }
  return "Não consegui salvar a resposta. Confira a conexão e tente de novo.";
}

form.addEventListener("input", () => { formAlterado = true; });
form.addEventListener("change", () => { formAlterado = true; });
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (enviando) return;
  formAlterado = true;

  const nome = campoNome.value;
  const status = new FormData(form).get("status");
  if (!nomeValido(nome) || !classificacoes.has(status)) {
    avisoEnvio = "Digite um nome válido e escolha uma resposta.";
  } else if (!firebaseConfig.apiKey) {
    avisoEnvio = "As confirmações estão indisponíveis até a configuração do Firebase.";
  } else if (!conectado) {
    avisoEnvio = "Sem conexão com o banco. Aguarde alguns instantes e tente de novo.";
  } else {
    enviando = true;
    botao.disabled = true;
    form.setAttribute("aria-busy", "true");
    avisoEnvio = "Salvando…";
    atualizarAviso();

    try {
      await prepararAuth();
      const usuario = auth.currentUser || (await sdkAuth.signInAnonymously(auth)).user;
      const resposta = sdkBanco.child(presencas, usuario.uid);
      const resultado = await sdkBanco.runTransaction(resposta, anterior => ({
        nome,
        status,
        ts: anterior?.ts ?? sdkBanco.serverTimestamp(),
        atualizadoEm: sdkBanco.serverTimestamp(),
      }), { applyLocally: false });
      if (!resultado.committed) throw new Error();
      avisoEnvio = "Resposta salva. Você pode mudar quando quiser.";
    } catch (erro) {
      avisoEnvio = mensagemErro(erro.code);
    } finally {
      enviando = false;
      botao.disabled = false;
      form.removeAttribute("aria-busy");
    }
  }
  atualizarAviso();
});

iniciarBanco();
