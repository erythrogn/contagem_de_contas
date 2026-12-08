function preencherSelect(seletor, itens, preferido) {
  const atual = preferido ?? seletor.value;
  seletor.innerHTML = itens
    .map(
      (i) =>
        `<option value="${escapar(i.valor)}">${escapar(i.rotulo)}</option>`,
    )
    .join('');
  seletor.value = itens.some((i) => i.valor === atual)
    ? atual
    : itens[0]
      ? itens[0].valor
      : '';
}

function renderizarCategoriasFormulario(preferido) {
  const tipo = tipoSelecionado();
  const itens =
    tipo === 'transferencia'
      ? []
      : estado.categorias
          .filter((c) => c.tipo === tipo)
          .map((c) => ({ valor: c.id, rotulo: c.nome }));
  preencherSelect(document.getElementById('campoCategoria'), itens, preferido);
}

function renderizarSeletores() {
  const contas = estado.contas.map((c) => ({ valor: c.id, rotulo: c.nome }));
  preencherSelect(document.getElementById('campoConta'), contas);
  preencherSelect(document.getElementById('campoContaDestino'), contas);
  renderizarCategoriasFormulario();
  preencherSelect(document.getElementById('filtroConta'), [
    { valor: '', rotulo: 'Todas as contas' },
    ...contas,
  ]);
  const categorias = estado.categorias.map((c) => ({
    valor: c.id,
    rotulo: c.nome,
  }));
  preencherSelect(document.getElementById('filtroCategoria'), [
    { valor: '', rotulo: 'Todas as categorias' },
    ...categorias,
  ]);
}
