function iniciar() {
  carregarPreferencias();
  aplicarPreferencias();
  mesReferencia = mesAtualIso();
  document.getElementById('mesReferencia').value = mesReferencia;
  estado = criarEstadoPadrao();
  vincularEventos();
  definirDataPadrao();
  atualizarFormularioTipo();
  criarControlesPainel();
  renderizarTudo();
  if (!ID_CLIENTE_GOOGLE) {
    mostrarEntrada(
      'Configuração pendente: informe o ID de cliente do Google na constante ID_CLIENTE_GOOGLE.',
    );
    document.getElementById('entrarGoogle').disabled = true;
    return;
  }
  restaurarSessao();
}

iniciar();
