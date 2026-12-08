function nomeJaExiste(lista, nome) {
  const normalizado = nome.toLocaleLowerCase('pt-BR');
  return lista.some(
    (item) => item.nome.toLocaleLowerCase('pt-BR') === normalizado,
  );
}

function adicionarConta(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeConta').value.trim();
  const bruto = document.getElementById('campoSaldoInicial').value;
  const saldo = bruto.trim() ? lerValor(bruto) : 0;
  if (!nome) {
    notificar('Informe o nome da conta.');
    return;
  }
  if (Number.isNaN(saldo)) {
    notificar('Saldo inicial inválido.');
    return;
  }
  if (nomeJaExiste(estado.contas, nome)) {
    notificar('Já existe uma conta com este nome.');
    return;
  }
  estado.contas.push({
    id: novoId(),
    nome: nome.slice(0, 60),
    saldoInicial: saldo,
  });
  document.getElementById('formConta').reset();
  atualizarTudo();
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
