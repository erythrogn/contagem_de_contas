function menuMobileAtivo() {
  return window.matchMedia('(max-width: 960px)').matches;
}

function definirMenu(aberto) {
  const barra = document.getElementById('barraLateral');
  const botao = document.getElementById('alternarMenu');
  barra.classList.toggle('aberto', aberto);
  document.getElementById('fundoMenu').hidden = !aberto;
  botao.setAttribute('aria-expanded', String(aberto));
  botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  botao.innerHTML = icone(aberto ? 'x' : 'menu');
  atualizarIcones();
}

function alternarMenu() {
  definirMenu(
    !document.getElementById('barraLateral').classList.contains('aberto'),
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
    .getElementById('barraLateral')
    .addEventListener('click', (evento) => {
      if (evento.target.closest('a, button') && menuMobileAtivo())
        definirMenu(false);
    });
  document.addEventListener('keydown', (evento) => {
    const aberto = document
      .getElementById('barraLateral')
      .classList.contains('aberto');
    if (evento.key === 'Escape' && aberto) definirMenu(false);
  });
  window
    .matchMedia('(min-width: 961px)')
    .addEventListener('change', (evento) => {
      if (evento.matches) definirMenu(false);
    });
}
