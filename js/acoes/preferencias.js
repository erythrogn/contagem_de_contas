function alternarTema() {
  preferencias.tema = preferencias.tema === 'escuro' ? 'claro' : 'escuro';
  salvarPreferencias();
  aplicarPreferencias();
  destruirGraficos();
  renderizarTudo();
}

function alternarPrivacidade() {
  preferencias.ocultarValores = !preferencias.ocultarValores;
  salvarPreferencias();
  destruirGraficos();
  renderizarTudo();
}
