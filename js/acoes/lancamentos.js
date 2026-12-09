function criarRecorrencia(lancamento, repeticao) {
  const divisao =
    repeticao.modo === 'parcelado'
      ? dividirParcelas(lancamento.valor, repeticao.total)
      : null;
  const rec = {
    id: novoId(),
    descricao: lancamento.descricao,
    valor: divisao ? divisao.base : lancamento.valor,
    valorUltimaParcela: divisao ? divisao.ultima : null,
    tipo: lancamento.tipo,
    contaId: lancamento.contaId,
    categoriaId: lancamento.categoriaId,
    diaDoMes: Number(lancamento.data.slice(8, 10)),
    inicio: lancamento.data.slice(0, 7),
    total: repeticao.total,
    modo: repeticao.modo,
    excluidos: [],
  };
  estado.recorrencias.push(rec);
  garantirRecorrencias();
  const primeira = estado.lancamentos.find(
    (l) => l.recorrenciaId === rec.id && l.data.startsWith(`${rec.inicio}-`),
  );
  if (primeira) primeira.pago = lancamento.pago;
  notificar(
    rec.modo === 'parcelado'
      ? `Parcelado criado em ${rec.total} parcelas.`
      : 'Recorrência criada.',
  );
}

function iniciarEdicao(id) {
  const lancamento = estado.lancamentos.find((l) => l.id === id);
  if (!lancamento) return;
  edicaoId = id;
  document.querySelector(
    `input[name="tipo"][value="${lancamento.tipo}"]`,
  ).checked = true;
  document.getElementById('campoDescricao').value = lancamento.descricao;
  document.getElementById('campoValor').value = (lancamento.valor / 100)
    .toFixed(2)
    .replace('.', ',');
  document.getElementById('campoData').value = lancamento.data;
  document.getElementById('campoConta').value = lancamento.contaId;
  atualizarFormularioTipo();
  if (lancamento.tipo === 'transferencia')
    document.getElementById('campoContaDestino').value =
      lancamento.contaDestinoId;
  else document.getElementById('campoCategoria').value = lancamento.categoriaId;
  document.getElementById('campoPago').checked = lancamento.pago;
  document.getElementById('tituloFormulario').textContent = 'Editar lançamento';
  document.getElementById('botaoFormulario').textContent = 'Salvar alteração';
  document.getElementById('cancelarEdicao').hidden = false;
  document.getElementById('erroFormulario').hidden = true;
  document
    .getElementById('blocoFormulario')
    .scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('campoDescricao').focus();
}

function sairEdicao() {
  edicaoId = null;
  document.querySelector('input[name="tipo"][value="despesa"]').checked = true;
  document.getElementById('campoDescricao').value = '';
  document.getElementById('campoValor').value = '';
  document.getElementById('campoPago').checked = true;
  document.getElementById('campoRepeticao').value = 'nenhuma';
  document.getElementById('campoQuantidade').value = '';
  document.getElementById('erroFormulario').hidden = true;
  document.getElementById('tituloFormulario').textContent = 'Novo lançamento';
  document.getElementById('botaoFormulario').textContent =
    'Adicionar lançamento';
  document.getElementById('cancelarEdicao').hidden = true;
  definirDataPadrao();
  atualizarFormularioTipo();
}

function enviarFormulario(evento) {
  evento.preventDefault();
  const resultado = lerFormulario();
  if (resultado.erro) {
    mostrarErro(resultado.erro);
    return;
  }
  if (edicaoId) {
    if (!salvarEdicao(resultado.lancamento)) return;
    notificar('Lançamento atualizado.');
  } else {
    const repeticao =
      resultado.lancamento.tipo === 'transferencia'
        ? { modo: null, total: null }
        : lerRepeticao();
    if (repeticao.erro) {
      mostrarErro(repeticao.erro);
      return;
    }
    if (repeticao.modo === 'recorrente') {
      const { descricao, valor, data } = resultado.lancamento;
      const dia = Number(data.slice(8, 10));
      const chave = chaveRecorrencia(descricao, valor, dia);
      if (
        estado.recorrencias.some(
          (r) =>
            r.modo === 'recorrente' &&
            chaveRecorrencia(r.descricao, r.valor, r.diaDoMes) === chave,
        )
      ) {
        mostrarErro(
          `Já existe uma recorrência "${descricao}" de ${moeda(valor)} no dia ${dia}. Ela não será duplicada.`,
        );
        return;
      }
    }
    const cartao = estado.contas.find(
      (c) => c.id === resultado.lancamento.contaId,
    );
    if (cartao && ehCartao(cartao) && resultado.lancamento.tipo === 'despesa') {
      resultado.lancamento.pago = false;
      const pendente = resultado.lancamento.valor;
      const disponivel = cartao.limite - usadoNoCartao(cartao.id);
      if (
        pendente > disponivel &&
        !confirm(
          `Esta compra ultrapassa o limite disponível de ${moeda(Math.max(disponivel, 0))} em ${cartao.nome}. Lançar mesmo assim?`,
        )
      )
        return;
    }
    if (repeticao.modo) {
      criarRecorrencia(resultado.lancamento, repeticao);
    } else {
      estado.lancamentos.push({
        ...resultado.lancamento,
        id: novoId(),
        recorrenciaId: null,
        parcela: null,
      });
      notificar('Lançamento adicionado.');
    }
  }
  sairEdicao();
  atualizarTudo();
  document.getElementById('campoDescricao').focus();
}

function excluirLancamento(id) {
  const lancamento = estado.lancamentos.find((l) => l.id === id);
  if (
    !lancamento ||
    !confirm(
      `Excluir "${lancamento.descricao}" de ${formatarDataLonga(lancamento.data)}?`,
    )
  )
    return;
  if (lancamento.recorrenciaId) {
    const rec = estado.recorrencias.find(
      (r) => r.id === lancamento.recorrenciaId,
    );
    if (rec) rec.excluidos.push(lancamento.data.slice(0, 7));
  }
  const vinculado = Boolean(metaDoLancamento(id));
  desfazerMovimentoMeta(id);
  estado.lancamentos = estado.lancamentos.filter((l) => l.id !== id);
  if (edicaoId === id) sairEdicao();
  atualizarTudo();
  notificar(
    vinculado ? 'Lançamento excluído e meta ajustada.' : 'Lançamento excluído.',
  );
}

function alternarPagamento(id) {
  const lancamento = estado.lancamentos.find((l) => l.id === id);
  if (!lancamento) return;
  lancamento.pago = !lancamento.pago;
  atualizarTudo();
  notificar(lancamento.pago ? 'Marcado como pago.' : 'Marcado como pendente.');
}

function removerRecorrenciaSemAviso(id) {
  estado.recorrencias = estado.recorrencias.filter((r) => r.id !== id);
  estado.lancamentos = estado.lancamentos.filter(
    (l) => !(l.recorrenciaId === id && statusLancamento(l) !== 'pago'),
  );
  estado.lancamentos.forEach((l) => {
    if (l.recorrenciaId === id) l.recorrenciaId = null;
  });
}

function removerRecorrencia(id) {
  const rec = estado.recorrencias.find((r) => r.id === id);
  if (
    !rec ||
    !confirm(
      `Excluir "${rec.descricao}"? Os lançamentos pendentes desta recorrência serão removidos. Os já pagos são mantidos no histórico.`,
    )
  )
    return;
  removerRecorrenciaSemAviso(id);
  if (edicaoId && !estado.lancamentos.some((l) => l.id === edicaoId))
    sairEdicao();
  atualizarTudo();
  notificar('Recorrência excluída.');
}

function limparRecorrenciasDuplicadas() {
  const duplicadas = recorrenciasDuplicadas();
  if (!duplicadas.length) {
    notificar('Não há recorrências duplicadas.');
    return;
  }
  if (
    !confirm(
      `Remover ${duplicadas.length} recorrência(s) duplicada(s)? Os lançamentos pendentes delas serão removidos. Os já pagos são mantidos no histórico.`,
    )
  )
    return;
  duplicadas.forEach((rec) => removerRecorrenciaSemAviso(rec.id));
  if (edicaoId && !estado.lancamentos.some((l) => l.id === edicaoId))
    sairEdicao();
  atualizarTudo();
  notificar(`${duplicadas.length} recorrência(s) duplicada(s) removida(s).`);
}

function converterEmTransferencia(lancamento, contaDestinoId) {
  if (lancamento.recorrenciaId) {
    const rec = estado.recorrencias.find(
      (r) => r.id === lancamento.recorrenciaId,
    );
    if (rec) rec.excluidos.push(lancamento.data.slice(0, 7));
  }
  Object.assign(lancamento, {
    tipo: 'transferencia',
    contaDestinoId,
    categoriaId: null,
    recorrenciaId: null,
    parcela: null,
  });
}

function salvarEdicao(dados) {
  const indice = estado.lancamentos.findIndex((l) => l.id === edicaoId);
  if (indice < 0) return true;
  const original = estado.lancamentos[indice];
  const novo = { ...original, ...dados };
  const mudouConta =
    original.tipo === 'despesa' &&
    novo.tipo === 'despesa' &&
    original.contaId !== novo.contaId;
  const serie =
    mudouConta && original.recorrenciaId
      ? estado.recorrencias.find((r) => r.id === original.recorrenciaId)
      : null;
  const aplicarSerie =
    Boolean(serie) &&
    confirm(
      'Aplicar a nova conta a todas as parcelas em aberto desta série? OK = parcelas em aberto (do mês atual em diante). Cancelar = somente este lançamento.',
    );
  const movidos = aplicarSerie
    ? estado.lancamentos.filter(
        (l) =>
          l.recorrenciaId === serie.id &&
          l.id !== original.id &&
          l.data.slice(0, 7) >= mesAtualIso() &&
          !l.pago,
      )
    : [];
  if (mudouConta && contaEhCartao(novo.contaId)) {
    const cartao = estado.contas.find((c) => c.id === novo.contaId);
    const pendente = somaValores([novo, ...movidos].filter(contaNoLimite));
    const disponivel = cartao.limite - usadoNoCartao(cartao.id);
    if (
      pendente > disponivel &&
      !confirm(
        `Esta alteração ultrapassa o limite disponível de ${moeda(Math.max(disponivel, 0))} em ${cartao.nome}. Mover mesmo assim?`,
      )
    )
      return false;
  }
  if (metaDoLancamento(original.id)) {
    if (novo.tipo !== original.tipo) {
      notificar(
        'Movimentações de metas não mudam de tipo. Exclua e lance de novo.',
      );
      return false;
    }
    if (contaEhCartao(novo.contaId)) {
      notificar('Movimentações de metas usam conta bancária, não cartão.');
      return false;
    }
    if (!sincronizarMovimentoMeta(original, novo)) {
      notificar('Esse valor deixaria a meta com saldo negativo.');
      return false;
    }
  }
  if (novo.tipo === 'transferencia' && original.tipo !== 'transferencia')
    converterEmTransferencia(novo, novo.contaDestinoId);
  if (novo.tipo === 'despesa' && contaEhCartao(novo.contaId)) novo.pago = false;
  estado.lancamentos[indice] = novo;
  if (aplicarSerie) {
    serie.contaId = novo.contaId;
    movidos.forEach((l) => {
      l.contaId = novo.contaId;
      if (contaEhCartao(novo.contaId)) l.pago = false;
    });
  }
  return true;
}
