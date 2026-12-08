function definirMes(mes) {
  mesReferencia = mes;
  document.getElementById('mesReferencia').value = mes;
  if (!edicaoId) definirDataPadrao();
  renderizarTudo();
}
