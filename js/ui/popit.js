const TAMANHO_POPIT = 5;
const CHAVE_SOM_POPIT = 'financas.popit.som.v1';
const bolhasEstouradas = new Set();
let somPopItAtivo = lerSomPopIt();
let contextoSomPopIt = null;

function lerSomPopIt() {
  try {
    return localStorage.getItem(CHAVE_SOM_POPIT) !== 'desligado';
  } catch (erro) {
    return true;
  }
}

function gravarSomPopIt() {
  try {
    localStorage.setItem(
      CHAVE_SOM_POPIT,
      somPopItAtivo ? 'ligado' : 'desligado',
    );
  } catch (erro) {
    /* a preferência vale só nesta sessão */
  }
}

function atualizarContadorPopIt() {
  const total = TAMANHO_POPIT * TAMANHO_POPIT;
  document.getElementById('contadorPopIt').textContent =
    `${bolhasEstouradas.size}/${total}`;
}

function atualizarBotaoSomPopIt() {
  const botao = document.getElementById('somPopIt');
  botao.setAttribute('aria-pressed', String(somPopItAtivo));
  botao.querySelector('span').textContent = somPopItAtivo
    ? 'Som ligado'
    : 'Som desligado';
}

function renderizarPopIt() {
  const alvo = document.getElementById('popit');
  if (!alvo) return;
  const total = TAMANHO_POPIT * TAMANHO_POPIT;
  alvo.style.setProperty('--colunas', String(TAMANHO_POPIT));
  alvo.innerHTML = Array.from({ length: total }, (_, i) => {
    const estourada = bolhasEstouradas.has(i);
    return `<button type="button" class="bolha${estourada ? ' estourada' : ''}" data-bolha="${i}" aria-pressed="${estourada}" aria-label="Bolha ${i + 1}"></button>`;
  }).join('');
  atualizarContadorPopIt();
  atualizarBotaoSomPopIt();
}

function tocarEstouro() {
  try {
    contextoSomPopIt =
      contextoSomPopIt ||
      new (window.AudioContext || window.webkitAudioContext)();
    const agora = contextoSomPopIt.currentTime;
    const oscilador = contextoSomPopIt.createOscillator();
    const ganho = contextoSomPopIt.createGain();
    oscilador.type = 'sine';
    oscilador.frequency.setValueAtTime(520, agora);
    oscilador.frequency.exponentialRampToValueAtTime(140, agora + 0.12);
    ganho.gain.setValueAtTime(0.25, agora);
    ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.14);
    oscilador.connect(ganho).connect(contextoSomPopIt.destination);
    oscilador.start(agora);
    oscilador.stop(agora + 0.15);
  } catch (erro) {
    /* o navegador bloqueou o áudio: segue sem som */
  }
}

function alternarBolha(evento) {
  const botao = evento.target.closest('[data-bolha]');
  if (!botao) return;
  const indice = Number(botao.dataset.bolha);
  if (bolhasEstouradas.has(indice)) {
    bolhasEstouradas.delete(indice);
    botao.classList.remove('estourada');
    botao.setAttribute('aria-pressed', 'false');
  } else {
    bolhasEstouradas.add(indice);
    botao.classList.add('estourada');
    botao.setAttribute('aria-pressed', 'true');
    if (somPopItAtivo) tocarEstouro();
  }
  atualizarContadorPopIt();
}

function reiniciarPopIt() {
  bolhasEstouradas.clear();
  renderizarPopIt();
}

function alternarSomPopIt() {
  somPopItAtivo = !somPopItAtivo;
  gravarSomPopIt();
  atualizarBotaoSomPopIt();
}
