// ====== Seletores principais ======
const nomeInput = document.getElementById("operadorNome");
const iniciarTemporizadorBtn = document.getElementById("iniciarTemporizador");
const concluirAtendimentoBtn = document.getElementById("concluirAtendimento");
const iniciarCronometroBtn = document.getElementById("iniciarCronometro");
const pararCronometroBtn = document.getElementById("pararCronometro");
const popupNome = document.getElementById("popupNome");
const fecharPopupNomeBtn = document.getElementById("fecharPopupNome");
const popupJustificativa = document.getElementById("popupJustificativa");
const concluirJustificativaBtn = document.getElementById("concluirJustificativaBtn");
const ignorarBtn = document.getElementById("ignorarBtn");
const justificarDepoisBtn = document.getElementById("justificarDepoisBtn");
const alertaSom = document.getElementById("alertaSom");
const tempoTemporizador = document.getElementById("temporizador");
const tempoCronometro = document.getElementById("cronometro");
const toggleDarkModeBtn = document.getElementById("toggleDarkMode");

const abrirPainelBtn = document.getElementById("abrirPainelBtn");
const painelLateral = document.getElementById("painelOperadorLateral");

const nomePainel = document.getElementById("nomePainel");
const totalAtendimentos = document.getElementById("totalAtendimentos");
const tempoMedio = document.getElementById("tempoMedio");
const totalJustificativas = document.getElementById("totalJustificativas");
const justificativasPendentes = document.getElementById("justificativasPendentes");
const limparHistoricoBtn = document.getElementById("limparHistoricoOperador");

const listaHistorico = document.getElementById("listaHistorico");
const toggleHistorico = document.getElementById("toggleHistorico");

// ====== Temporizador ======
let temporizadorInicio = null;
let temporizadorLimite = 6 * 60 * 1000;
let temporizadorIntervalo;

// ====== Cronômetro livre ======
let cronometroInicio = null;
let cronometroIntervalo;
let alertaCronometroLimite = 1 * 60 * 1000;

let tempoExcedente = 0;
let cronometroPosTemporizador = false;

// ====== Dados de histórico e estatísticas ======
let atendimentos = [];
let justificativas = 0;
let pendentes = 0;

// ====== Validar nome antes de iniciar ======
function validarNome() {
  const nome = nomeInput.value.trim();
  if (!nome) {
    popupNome.classList.remove("hidden");
    return false;
  }
  return true;
}

// ====== Formatador de tempo (mm:ss) ======
function formatarTempo(ms) {
  const totalSegundos = Math.floor(ms / 1000);
  const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const segundos = String(totalSegundos % 60).padStart(2, "0");
  return `${minutos}:${segundos}`;
}

// ====== Temporizador ======
function iniciarTemporizador() {
  if (!validarNome()) return;
  temporizadorInicio = performance.now();
  clearInterval(temporizadorIntervalo);
  temporizadorIntervalo = setInterval(() => {
    const tempoAtual = performance.now();
    const restante = temporizadorLimite - (tempoAtual - temporizadorInicio);
    tempoTemporizador.textContent = formatarTempo(restante);

    if (restante <= 0) {
      clearInterval(temporizadorIntervalo);
      tempoTemporizador.textContent = "00:00";
      iniciarCronometro();
      alertaSom.play();
    }
  }, 1000);
}

// ====== Concluir Atendimento ======
function concluirAtendimento() {
  clearInterval(temporizadorIntervalo);
  let tempoUtilizado = temporizadorInicio ? performance.now() - temporizadorInicio : temporizadorLimite;
  tempoTemporizador.textContent = formatarTempo(temporizadorLimite);
  temporizadorInicio = null;

  registrarAtendimento(tempoUtilizado, false, false, null);
}

// ====== Cronômetro ======
function iniciarCronometro() {
  if (!validarNome()) return;
  cronometroInicio = performance.now();
  clearInterval(cronometroIntervalo);
  cronometroIntervalo = setInterval(() => {
    const tempoAtual = performance.now();
    const decorrido = tempoAtual - cronometroInicio;
    tempoCronometro.textContent = formatarTempo(decorrido);
  }, 1000);
  temporizadorInicio = null;
  cronometroPosTemporizador = true;
}

function pararCronometro() {
  clearInterval(cronometroIntervalo);
  const tempoFinal = performance.now() - cronometroInicio;
  tempoCronometro.textContent = formatarTempo(tempoFinal);

  if (temporizadorInicio === null) {
    popupJustificativa.classList.remove("hidden");
    tempoExcedente = tempoFinal;
  }
}

// ====== Pop-ups ======
fecharPopupNomeBtn.onclick = () => popupNome.classList.add("hidden");

concluirJustificativaBtn.onclick = () => {
  popupJustificativa.classList.add("hidden");
  const texto = document.getElementById("justificativaTexto").value.trim();
  registrarAtendimento(tempoExcedente, true, false, texto);
  tempoExcedente = 0;
  tempoCronometro.textContent = "00:00";
};

justificarDepoisBtn.onclick = ignorarBtn.onclick = () => {
  popupJustificativa.classList.add("hidden");
  const tempoTotal = temporizadorLimite + tempoExcedente;
  registrarAtendimento(tempoTotal, false, true);
  tempoExcedente = 0;
  tempoCronometro.textContent = "00:00";
  cronometroInicio = null;
  cronometroPosTemporizador = false;
};

// ====== Modo escuro ======
toggleDarkModeBtn.onclick = () => {
  document.body.classList.toggle("dark-mode");
};

// ====== Histórico e estatísticas ======
function registrarAtendimento(temporizadorMs, teveJustificativa, estaPendente, textoJustificativa = null) {
  let tempoTotal = tempoExcedente > 0 ? temporizadorLimite + tempoExcedente : temporizadorMs;
  atendimentos.push(tempoTotal);

  if (teveJustificativa) justificativas++;
  if (estaPendente) pendentes++;

  adicionarHistorico(tempoTotal, textoJustificativa, estaPendente);
  atualizarPainel();
  tempoExcedente = 0;

  salvarNoLocalStorage();
}

function adicionarHistorico(tempoTotalMs, justificativaTexto, estaPendente) {
  const li = document.createElement("li");
  const nome = nomeInput.value.trim() || "–";
  const horario = new Date().toLocaleTimeString();
  const data = new Date().toLocaleDateString();
  const tempoFormatado = formatarTempo(tempoTotalMs);

  let texto = `${data} às ${horario} — Atendimento por ${nome} — Duração: ${tempoFormatado}`;

  if (justificativaTexto) {
    texto += ` — Justificativa: ${justificativaTexto}`;
  } else if (estaPendente) {
    texto += " — pendente de justificativa";
  } else {
    texto += " — concluído dentro do tempo";
  }

  li.textContent = texto;

  if (estaPendente) {
    const btnEditar = document.createElement("button");
    btnEditar.textContent = "✏️ Justificar";
    btnEditar.classList.add("editar-btn");
    btnEditar.onclick = () => {
      itemEmEdicao = li;
      document.getElementById("popupEdicaoJustificativa").classList.remove("hidden");
    };
    li.appendChild(btnEditar);
  }

  listaHistorico.appendChild(li);
}

toggleHistorico.onclick = () => {
  listaHistorico.classList.toggle("hidden");
};

limparHistoricoBtn.onclick = () => {
  atendimentos = [];
  justificativas = 0;
  pendentes = 0;
  listaHistorico.innerHTML = "";
  atualizarPainel();
};

function atualizarPainel() {
  const nome = nomeInput.value.trim() || "–";
  nomePainel.textContent = nome;
  totalAtendimentos.textContent = atendimentos.length;
  tempoMedio.textContent = atendimentos.length > 0
    ? formatarTempo(atendimentos.reduce((a, b) => a + b, 0) / atendimentos.length)
    : "00:00";
  totalJustificativas.textContent = justificativas;
  justificativasPendentes.textContent = pendentes;
}

function salvarNoLocalStorage() {
  const dados = {
    atendimentos,
    justificativas,
    pendentes,
    historicoHTML: listaHistorico.innerHTML,
    timestamp: Date.now()
  };
  localStorage.setItem("dadosOperador", JSON.stringify(dados));
}

function carregarDoLocalStorage() {
  const dadosSalvos = localStorage.getItem("dadosOperador");
  if (!dadosSalvos) return;

  const dados = JSON.parse(dadosSalvos);
  const agora = Date.now();
  const dozeHoras = 12 * 60 * 60 * 1000;

  if (agora - dados.timestamp < dozeHoras) {
    atendimentos = dados.atendimentos || [];
    justificativas = dados.justificativas || 0;
    pendentes = dados.pendentes || 0;
    listaHistorico.innerHTML = dados.historicoHTML || "";
    atualizarPainel();
  } else {
    localStorage.removeItem("dadosOperador");
  }
}

// ====== Painel lateral ======
abrirPainelBtn.onclick = () => {
  painelLateral.classList.toggle("painel-aberto");
};

// ====== Edição de justificativa pendente ======
let itemEmEdicao = null;

document.getElementById("salvarEdicaoBtn").onclick = () => {
  const novaJustificativa = document.getElementById("novaJustificativaTexto").value.trim();
  if (novaJustificativa && itemEmEdicao) {
    const btn = itemEmEdicao.querySelector(".editar-btn");
    if (btn) btn.remove();
    itemEmEdicao.textContent += ` — Justificativa: ${novaJustificativa}`;
    document.getElementById("popupEdicaoJustificativa").classList.add("hidden");
    itemEmEdicao = null;
    pendentes--;
    justificativas++;
    atualizarPainel();
  }
};

document.getElementById("cancelarEdicaoBtn").onclick = () => {
  document.getElementById("popupEdicaoJustificativa").classList.add("hidden");
};

// ====== Botões principais ======
iniciarTemporizadorBtn.onclick = iniciarTemporizador;
// iniciarCronometroBtn.onclick = iniciarCronometro;
pararCronometroBtn.onclick = pararCronometro;
concluirAtendimentoBtn.onclick = concluirAtendimento;

document.addEventListener("DOMContentLoaded", () => {
  carregarDoLocalStorage();
});

console.log("Dados salvos:", localStorage.getItem("dadosOperador"));
