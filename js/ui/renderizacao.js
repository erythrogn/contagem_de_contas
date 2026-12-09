function renderizarTudo() {
  renderizarNavegacao();
  aplicarLayoutPainel();
  renderizarSeletores();
  renderizarResumo();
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
