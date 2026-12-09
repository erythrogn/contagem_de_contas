function alterarOrcamento(evento) {
  const campo = evento.target;
  const id = campo.dataset.orcamento;
  if (!id) return;
  const valor = campo.value.trim() ? lerValor(campo.value) : 0;
  if (!Number.isFinite(valor) || valor < 0) {
    notificar('Informe um limite válido.');
    renderizarOrcamentos();
    return;
  }
  if (valor > 0) estado.orcamentos[id] = valor;
  else delete estado.orcamentos[id];
  atualizarTudo();
}

function criarMeta(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeMeta').value.trim();
  const alvo = lerValor(document.getElementById('campoAlvoMeta').value);
  if (!nome) {
    notificar('Informe o nome da meta.');
    return;
  }
  if (!Number.isFinite(alvo) || alvo <= 0) {
    notificar('Informe um valor alvo maior que zero.');
    return;
  }
  estado.metas.push({
    id: novoId(),
    nome: nome.slice(0, 60),
    alvo,
    atual: 0,
    reserva: document.getElementById('campoReservaMeta').checked,
    movimentos: [],
  });
  document.getElementById('formMeta').reset();
  atualizarTudo();
  notificar('Meta criada.');
}

function depositarMeta(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const meta = estado.metas.find((m) => m.id === formulario.dataset.meta);
  if (!meta) return;
  const valor = lerValor(formulario.elements.valor.value);
  if (!Number.isFinite(valor) || valor <= 0) {
    notificar('Informe um valor maior que zero.');
    return;
  }
  const conta = estado.contas.find(
    (c) => c.id === formulario.elements.conta.value,
  );
  if (!conta || ehCartao(conta)) {
    notificar('Escolha uma conta bancária.');
    return;
  }
  const retirar = formulario.elements.operacao.value === 'retirar';
  if (retirar && valor > meta.atual) {
    notificar('O valor é maior que o saldo guardado nesta meta.');
    return;
  }
  const data = hojeIso();
  const lancamento = {
    id: novoId(),
    data,
    descricao: `${retirar ? 'Resgate' : 'Aporte'}: ${meta.nome}`.slice(0, 80),
    valor,
    tipo: retirar ? 'receita' : 'despesa',
    contaId: conta.id,
    contaDestinoId: null,
    categoriaId: categoriaDeMovimento(
      retirar ? NOME_CATEGORIA_RESGATE : NOME_CATEGORIA_APORTE,
      retirar ? 'receita' : 'despesa',
    ),
    pago: true,
    recorrenciaId: null,
    pagamentoFatura: false,
    parcela: null,
  };
  estado.lancamentos.push(lancamento);
  meta.atual += retirar ? -valor : valor;
  meta.movimentos = [
    ...(meta.movimentos || []),
    {
      id: novoId(),
      data,
      tipo: retirar ? 'retirar' : 'guardar',
      valor,
      contaId: conta.id,
      lancamentoId: lancamento.id,
    },
  ];
  formulario.reset();
  atualizarTudo();
  if (retirar) notificar(`Resgate registrado em ${conta.nome}.`);
  else if (meta.atual >= meta.alvo) notificar(`Meta "${meta.nome}" concluída.`);
  else notificar(`Valor guardado na meta e debitado de ${conta.nome}.`);
}

function editarMeta(id) {
  const meta = estado.metas.find((m) => m.id === id);
  if (!meta) return;
  const bruto = prompt('Nome da meta', meta.nome);
  if (bruto === null) return;
  const nome = bruto.trim();
  if (!nome) {
    notificar('Informe o nome da meta.');
    return;
  }
  const alvoBruto = prompt(
    `Valor alvo de ${nome} (R$)`,
    (meta.alvo / 100).toFixed(2).replace('.', ','),
  );
  if (alvoBruto === null) return;
  const alvo = lerValor(alvoBruto);
  if (!Number.isFinite(alvo) || alvo <= 0) {
    notificar('Informe um valor alvo maior que zero.');
    return;
  }
  meta.nome = nome.slice(0, 60);
  meta.alvo = alvo;
  atualizarTudo();
  notificar('Meta atualizada.');
}

function removerMeta(id) {
  const meta = estado.metas.find((m) => m.id === id);
  if (!meta || !confirm(`Excluir a meta "${meta.nome}"?`)) return;
  estado.metas = estado.metas.filter((m) => m.id !== id);
  atualizarTudo();
}
