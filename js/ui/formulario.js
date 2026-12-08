function tipoSelecionado() {
  const marcado = document.querySelector('input[name="tipo"]:checked');
  return marcado ? marcado.value : 'despesa';
}

function atualizarCampoQuantidade() {
  const modo = document.getElementById('campoRepeticao').value;
  document.getElementById('campoQuantidadeWrap').hidden = modo === 'nenhuma';
  document.getElementById('rotuloQuantidade').textContent =
    modo === 'parcelado'
      ? 'Número de parcelas'
      : 'Número de meses (vazio = sem fim)';
}

function atualizarFormularioTipo() {
  const transferencia = tipoSelecionado() === 'transferencia';
  document.getElementById('campoCategoriaWrap').hidden = transferencia;
  document.getElementById('campoDestinoWrap').hidden = !transferencia;
  document.getElementById('rotuloConta').textContent = transferencia
    ? 'Conta de origem'
    : 'Conta';
  document.getElementById('blocoRepeticao').hidden =
    transferencia || Boolean(edicaoId);
  renderizarCategoriasFormulario();
  atualizarCampoQuantidade();
}

function definirDataPadrao() {
  document.getElementById('campoData').value =
    mesReferencia === mesAtualIso() ? hojeIso() : `${mesReferencia}-01`;
}

function mostrarErro(mensagem) {
  const erro = document.getElementById('erroFormulario');
  erro.textContent = mensagem;
  erro.hidden = false;
}

function lerFormulario() {
  const descricao = document.getElementById('campoDescricao').value.trim();
  const valor = lerValor(document.getElementById('campoValor').value);
  const data = document.getElementById('campoData').value;
  const tipo = tipoSelecionado();
  const contaId = document.getElementById('campoConta').value;
  const categoriaId = document.getElementById('campoCategoria').value;
  const contaDestinoId = document.getElementById('campoContaDestino').value;
  const pago = document.getElementById('campoPago').checked;
  if (!descricao) return { erro: 'Informe a descrição do lançamento.' };
  if (!Number.isFinite(valor) || valor <= 0)
    return { erro: 'Informe um valor maior que zero.' };
  if (!DATA_ISO.test(data)) return { erro: 'Informe uma data válida.' };
  if (!contaId) return { erro: 'Cadastre uma conta antes de lançar.' };
  if (tipo === 'transferencia') {
    if (!contaDestinoId)
      return { erro: 'Cadastre uma segunda conta para transferir.' };
    if (contaDestinoId === contaId)
      return {
        erro: 'A conta de destino precisa ser diferente da conta de origem.',
      };
    return {
      lancamento: {
        descricao: descricao.slice(0, 80),
        valor,
        data,
        tipo,
        contaId,
        contaDestinoId,
        categoriaId: null,
        pago,
      },
    };
  }
  if (!categoriaId)
    return {
      erro: `Cadastre uma categoria de ${tipo === 'receita' ? 'receita' : 'despesa'} antes de lançar.`,
    };
  return {
    lancamento: {
      descricao: descricao.slice(0, 80),
      valor,
      data,
      tipo,
      contaId,
      contaDestinoId: null,
      categoriaId,
      pago,
    },
  };
}

function lerRepeticao() {
  const modo = document.getElementById('campoRepeticao').value;
  if (modo === 'nenhuma') return { modo: null, total: null };
  const bruto = document.getElementById('campoQuantidade').value.trim();
  if (modo === 'parcelado') {
    const parcelas = Number(bruto);
    if (!Number.isInteger(parcelas) || parcelas < 2 || parcelas > 120)
      return { erro: 'Informe o número de parcelas, entre 2 e 120.' };
    return { modo, total: parcelas };
  }
  if (!bruto) return { modo, total: null };
  const meses = Number(bruto);
  if (!Number.isInteger(meses) || meses < 1 || meses > 120)
    return {
      erro: 'Informe a quantidade de meses, entre 1 e 120, ou deixe vazio.',
    };
  return { modo, total: meses };
}
