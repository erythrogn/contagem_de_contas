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
    const indice = estado.lancamentos.findIndex((l) => l.id === edicaoId);
    if (indice >= 0)
      estado.lancamentos[indice] = {
        ...estado.lancamentos[indice],
        ...resultado.lancamento,
      };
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
  estado.lancamentos = estado.lancamentos.filter((l) => l.id !== id);
  if (edicaoId === id) sairEdicao();
  atualizarTudo();
  notificar('Lançamento excluído.');
}

function alternarPagamento(id) {
  const lancamento = estado.lancamentos.find((l) => l.id === id);
  if (!lancamento) return;
  lancamento.pago = !lancamento.pago;
  atualizarTudo();
  notificar(lancamento.pago ? 'Marcado como pago.' : 'Marcado como pendente.');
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
  estado.recorrencias = estado.recorrencias.filter((r) => r.id !== id);
  estado.lancamentos = estado.lancamentos.filter(
    (l) => !(l.recorrenciaId === id && !l.pago),
  );
  estado.lancamentos.forEach((l) => {
    if (l.recorrenciaId === id) l.recorrenciaId = null;
  });
  if (edicaoId && !estado.lancamentos.some((l) => l.id === edicaoId))
    sairEdicao();
  atualizarTudo();
  notificar('Recorrência excluída.');
}
