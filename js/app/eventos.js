function vincularEventos() {
  vincularMenu();
  window.addEventListener('hashchange', () => {
    renderizarNavegacao();
    window.scrollTo({ top: 0 });
  });
  document.getElementById('entrarGoogle').addEventListener('click', entrar);
  document.getElementById('sair').addEventListener('click', sair);
  document
    .getElementById('alternarTema')
    .addEventListener('click', alternarTema);
  document
    .getElementById('alternarPrivacidade')
    .addEventListener('click', alternarPrivacidade);
  document.getElementById('exportarCsv').addEventListener('click', exportarCsv);
  document.getElementById('exportar').addEventListener('click', exportarDados);
  document
    .getElementById('importar')
    .addEventListener('click', () =>
      document.getElementById('arquivoImportar').click(),
    );
  document
    .getElementById('arquivoImportar')
    .addEventListener('change', (evento) => {
      const arquivo = evento.target.files[0];
      evento.target.value = '';
      if (arquivo) importarArquivo(arquivo);
    });
  document
    .getElementById('imprimir')
    .addEventListener('click', imprimirRelatorio);
  document
    .getElementById('mesAnterior')
    .addEventListener('click', () =>
      definirMes(deslocarMes(mesReferencia, -1)),
    );
  document
    .getElementById('mesSeguinte')
    .addEventListener('click', () => definirMes(deslocarMes(mesReferencia, 1)));
  document
    .getElementById('mesAtual')
    .addEventListener('click', () => definirMes(mesAtualIso()));
  document
    .getElementById('mesReferencia')
    .addEventListener('change', (evento) => {
      if (evento.target.value) definirMes(evento.target.value);
    });
  document
    .getElementById('formLancamento')
    .addEventListener('submit', enviarFormulario);
  document
    .getElementById('cancelarEdicao')
    .addEventListener('click', sairEdicao);
  document
    .querySelectorAll('input[name="tipo"]')
    .forEach((radio) =>
      radio.addEventListener('change', atualizarFormularioTipo),
    );
  document
    .getElementById('campoRepeticao')
    .addEventListener('change', atualizarCampoQuantidade);
  ['filtroTipo', 'filtroForma', 'filtroConta', 'filtroCategoria'].forEach(
    (id) =>
      document
        .getElementById(id)
        .addEventListener('change', renderizarListaLancamentos),
  );
  document
    .getElementById('filtroTexto')
    .addEventListener('input', renderizarListaLancamentos);
  document
    .getElementById('listaLancamentos')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-acao]');
      if (!botao) return;
      const id = botao.dataset.id;
      if (botao.dataset.acao === 'pagar') alternarPagamento(id);
      else if (botao.dataset.acao === 'editar') iniciarEdicao(id);
      else excluirLancamento(id);
    });
  document
    .getElementById('formConta')
    .addEventListener('submit', adicionarConta);
  document
    .getElementById('formCategoria')
    .addEventListener('submit', adicionarCategoria);
  document.getElementById('listaContas').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-remover-conta]');
    if (botao) removerConta(botao.dataset.removerConta);
  });
  document
    .getElementById('listaCategorias')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-remover-categoria]');
      const renomear = evento.target.closest('[data-renomear-categoria]');
      if (renomear) renomearCategoria(renomear.dataset.renomearCategoria);
      if (botao) removerCategoria(botao.dataset.removerCategoria);
    });
  document.getElementById('formMeta').addEventListener('submit', criarMeta);
  document.getElementById('listaMetas').addEventListener('submit', (evento) => {
    if (evento.target.matches('.meta-depositar')) depositarMeta(evento);
  });
  document.getElementById('listaMetas').addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-meta-editar]');
    if (editar) editarMeta(editar.dataset.metaEditar);
    const botao = evento.target.closest('[data-meta-remover]');
    if (botao) removerMeta(botao.dataset.metaRemover);
  });
  document
    .getElementById('listaOrcamentos')
    .addEventListener('change', alterarOrcamento);
  document
    .getElementById('listaRecorrencias')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-recorrencia-remover]');
      if (botao) removerRecorrencia(botao.dataset.recorrenciaRemover);
      if (evento.target.closest('[data-limpar-duplicadas]'))
        limparRecorrenciasDuplicadas();
    });
  document
    .getElementById('personalizarPainel')
    .addEventListener('click', alternarEdicaoPainel);
  document
    .getElementById('painelBlocos')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-acao-bloco]');
      if (!botao) return;
      const id = botao.closest('[data-bloco]').dataset.bloco;
      const acao = botao.dataset.acaoBloco;
      if (acao === 'subir') moverBloco(id, -1);
      else if (acao === 'descer') moverBloco(id, 1);
      else if (acao === 'largura') alternarLargura(id);
      else ocultarBloco(id);
    });
  document
    .getElementById('barraOcultos')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-mostrar]');
      if (botao) mostrarBloco(botao.dataset.mostrar);
    });
  document
    .getElementById('restaurarPainel')
    .addEventListener('click', restaurarPainel);
  document
    .getElementById('campoTipoConta')
    .addEventListener('change', atualizarFormularioConta);
  document
    .getElementById('campoConta')
    .addEventListener('change', aoMudarConta);
  document
    .getElementById('campoValor')
    .addEventListener('input', atualizarDicaParcelas);
  document
    .getElementById('campoQuantidade')
    .addEventListener('input', atualizarDicaParcelas);
  document.getElementById('listaContas').addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-editar-conta]');
    if (editar) editarConta(editar.dataset.editarConta);
    const botao = evento.target.closest('[data-editar-limite]');
    if (botao) editarLimiteCartao(botao.dataset.editarLimite);
  });
  document
    .getElementById('listaCartoes')
    .addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-pagar-fatura]');
      if (botao) pagarFatura(botao.dataset.pagarFatura);
      if (evento.target.closest('[data-migrar-faturas]'))
        migrarPagamentosDeFatura();
    });
  document.getElementById('listaSaldos').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-atualizar-saldo]');
    if (botao) atualizarSaldoConta(botao.dataset.atualizarSaldo);
  });
  document.getElementById('listaContas').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-atualizar-saldo]');
    if (botao) atualizarSaldoConta(botao.dataset.atualizarSaldo);
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(temporizadorLocal);
    salvarCache();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      clearTimeout(temporizadorLocal);
      salvarCache();
    }
  });
  window.addEventListener('load', () => {
    atualizarIcones();
    if (!window.Chart) document.getElementById('avisoGraficos').hidden = false;
    atualizarGraficos();
  });
}
