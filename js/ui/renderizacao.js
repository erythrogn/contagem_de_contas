function renderizarTudo() {
  renderizarNavegacao();
  aplicarLayoutPainel();
  renderizarSeletores();
  renderizarResumo();
  renderizarAvisos();
  renderizarListaLancamentos();
  renderizarGraficoCategorias();
  renderizarSaldos();
  renderizarCartoes();
  renderizarOrcamentos();
  renderizarMetas();
  renderizarRecorrencias();
  renderizarGerenciamento();
  atualizarBotoesPreferencias();
  atualizarIcones();
  atualizarGraficos();
}

function atualizarTudo() {
  renderizarTudo();
  agendarSalvamento();
}
