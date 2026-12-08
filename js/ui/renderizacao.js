function renderizarTudo() {
  aplicarLayoutPainel();
  renderizarSeletores();
  renderizarResumo();
  renderizarListaLancamentos();
  renderizarGraficoCategorias();
  renderizarSaldos();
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
