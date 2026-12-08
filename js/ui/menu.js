function menuMobileAtivo() {
  return window.matchMedia('(max-width: 560px)').matches;
}

function definirMenu(aberto) {
  const acoes = document.getElementById('cabecalhoAcoes');
  const botao = document.getElementById('alternarMenu');
  acoes.classList.toggle('aberto', aberto);
  document.getElementById('fundoMenu').hidden = !aberto;
  botao.setAttribute('aria-expanded', String(aberto));
  botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  botao.innerHTML = icone(aberto ? 'x' : 'menu');
  atualizarIcones();
}

function alternarMenu() {
  definirMenu(
    !document.getElementById('cabecalhoAcoes').classList.contains('aberto'),
  );
}

function vincularMenu() {
  document
    .getElementById('alternarMenu')
    .addEventListener('click', alternarMenu);
  document
    .getElementById('fundoMenu')
    .addEventListener('click', () => definirMenu(false));
  document
    .getElementById('cabecalhoAcoes')
    .addEventListener('click', (evento) => {
      if (evento.target.closest('button') && menuMobileAtivo())
        definirMenu(false);
    });
  document.addEventListener('keydown', (evento) => {
    const aberto = document
      .getElementById('cabecalhoAcoes')
      .classList.contains('aberto');
    if (evento.key === 'Escape' && aberto) definirMenu(false);
  });
  window
    .matchMedia('(min-width: 561px)')
    .addEventListener('change', (evento) => {
      if (evento.matches) definirMenu(false);
    });
}
