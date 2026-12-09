function nomeJaExiste(lista, nome, ignorarId = null) {
  const normalizado = nome.toLocaleLowerCase('pt-BR');
  return lista.some(
    (item) =>
      item.id !== ignorarId &&
      item.nome.toLocaleLowerCase('pt-BR') === normalizado,
  );
}

function adicionarConta(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeConta').value.trim();
  const cartao = document.getElementById('campoTipoConta').value === 'cartao';
  const bruto = document.getElementById('campoSaldoInicial').value;
  const valor = bruto.trim() ? lerValor(bruto) : 0;
  if (!nome) {
    notificar('Informe o nome da conta.');
    return;
  }
  if (Number.isNaN(valor)) {
    notificar(cartao ? 'Limite inválido.' : 'Saldo inicial inválido.');
    return;
  }
  if (cartao && valor <= 0) {
    notificar('Informe o limite do cartão.');
    return;
  }
  if (nomeJaExiste(estado.contas, nome)) {
    notificar('Já existe uma conta com este nome.');
    return;
  }
  estado.contas.push({
    id: novoId(),
    nome: nome.slice(0, 60),
    saldoInicial: cartao ? 0 : valor,
    tipo: cartao ? 'cartao' : 'conta',
    limite: cartao ? valor : null,
  });
  document.getElementById('formConta').reset();
  atualizarFormularioConta();
  atualizarTudo();
}

function editarConta(id) {
  const conta = estado.contas.find((c) => c.id === id);
  if (!conta) return;
  const bruto = prompt('Nome da conta', conta.nome);
  if (bruto === null) return;
  const nome = bruto.trim();
  if (!nome) {
    notificar('Informe o nome da conta.');
    return;
  }
  if (nomeJaExiste(estado.contas, nome, id)) {
    notificar('Já existe uma conta com este nome.');
    return;
  }
  if (!ehCartao(conta)) {
    const saldoBruto = prompt(
      `Saldo inicial de ${nome} (R$)`,
      (conta.saldoInicial / 100).toFixed(2).replace('.', ','),
    );
    if (saldoBruto === null) return;
    const saldo = lerValor(saldoBruto);
    if (!Number.isFinite(saldo)) {
      notificar('Saldo inicial inválido.');
      return;
    }
    conta.saldoInicial = saldo;
  }
  conta.nome = nome.slice(0, 60);
  atualizarTudo();
  notificar('Conta atualizada.');
}

function renomearCategoria(id) {
  const categoria = estado.categorias.find((c) => c.id === id);
  if (!categoria) return;
  const bruto = prompt('Novo nome da categoria', categoria.nome);
  if (bruto === null) return;
  const nome = bruto.trim();
  if (!nome) {
    notificar('Informe o nome da categoria.');
    return;
  }
  if (
    nomeJaExiste(
      estado.categorias.filter((c) => c.tipo === categoria.tipo),
      nome,
      id,
    )
  ) {
    notificar('Já existe uma categoria com este nome.');
    return;
  }
  categoria.nome = nome.slice(0, 60);
  atualizarTudo();
  notificar('Categoria renomeada.');
}

function editarLimiteCartao(id) {
  const conta = estado.contas.find((c) => c.id === id);
  if (!conta || !ehCartao(conta)) return;
  const bruto = prompt(
    `Novo limite de ${conta.nome} (R$)`,
    (conta.limite / 100).toFixed(2).replace('.', ','),
  );
  if (bruto === null) return;
  const limite = lerValor(bruto);
  if (!Number.isFinite(limite) || limite <= 0) {
    notificar('Informe um limite maior que zero.');
    return;
  }
  conta.limite = limite;
  atualizarTudo();
  notificar('Limite atualizado.');
}

function adicionarCategoria(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeCategoria').value.trim();
  const tipo = document.getElementById('campoTipoCategoria').value;
  if (!nome) {
    notificar('Informe o nome da categoria.');
    return;
  }
  if (
    nomeJaExiste(
      estado.categorias.filter((c) => c.tipo === tipo),
      nome,
    )
  ) {
    notificar('Já existe uma categoria com este nome.');
    return;
  }
  estado.categorias.push({ id: novoId(), nome: nome.slice(0, 60), tipo });
  document.getElementById('formCategoria').reset();
  atualizarTudo();
}

function removerConta(id) {
  const conta = estado.contas.find((c) => c.id === id);
  if (!conta) return;
  if (estado.contas.length <= 1) {
    notificar('Mantenha ao menos uma conta.');
    return;
  }
  if (
    estado.lancamentos.some((l) => l.contaId === id || l.contaDestinoId === id)
  ) {
    notificar(
      'Esta conta tem lançamentos. Exclua esses lançamentos antes de removê-la.',
    );
    return;
  }
  if (!confirm(`Remover a conta "${conta.nome}"?`)) return;
  estado.contas = estado.contas.filter((c) => c.id !== id);
  atualizarTudo();
}

function removerCategoria(id) {
  const categoria = estado.categorias.find((c) => c.id === id);
  if (!categoria) return;
  if (
    estado.lancamentos.some((l) => l.categoriaId === id) ||
    estado.recorrencias.some((r) => r.categoriaId === id)
  ) {
    notificar(
      'Esta categoria tem lançamentos ou recorrências. Remova-os antes.',
    );
    return;
  }
  if (!confirm(`Remover a categoria "${categoria.nome}"?`)) return;
  estado.categorias = estado.categorias.filter((c) => c.id !== id);
  delete estado.orcamentos[id];
  atualizarTudo();
}

function atualizarSaldoConta(id) {
  const conta = estado.contas.find((c) => c.id === id);
  if (!conta || ehCartao(conta)) return;
  const atual = saldosPorConta(hojeIso()).find((item) => item.conta.id === id);
  const saldoAtual = atual ? atual.saldo : 0;
  const bruto = prompt(
    `Saldo atual de ${conta.nome} (R$). A diferença será lançada como ajuste de saldo.`,
    (saldoAtual / 100).toFixed(2).replace('.', ','),
  );
  if (bruto === null) return;
  const informado = lerValor(bruto);
  if (!Number.isFinite(informado)) {
    notificar('Informe um saldo válido.');
    return;
  }
  const diferenca = informado - saldoAtual;
  if (diferenca === 0) {
    notificar('O saldo já está igual ao informado.');
    return;
  }
  const tipo = diferenca > 0 ? 'receita' : 'despesa';
  estado.lancamentos.push({
    id: novoId(),
    data: hojeIso(),
    descricao: 'Ajuste de saldo',
    valor: Math.abs(diferenca),
    tipo,
    contaId: conta.id,
    contaDestinoId: null,
    categoriaId: categoriaDeMovimento('Ajuste de saldo', tipo),
    pago: true,
    recorrenciaId: null,
    pagamentoFatura: false,
    parcela: null,
    interno: 'ajuste',
  });
  atualizarTudo();
  notificar(`Saldo de ${conta.nome} atualizado para ${moeda(informado)}.`);
}
