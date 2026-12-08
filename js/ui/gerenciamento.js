function renderizarGerenciamento() {
  document.getElementById('listaContas').innerHTML = estado.contas
    .map(
      (c) =>
        `<div class="linha-simples"><span class="texto"><strong>${escapar(c.nome)}</strong><span class="ajuda">saldo inicial ${moeda(c.saldoInicial)}</span></span><button type="button" class="botao botao-icone botao-discreto" data-remover-conta="${escapar(c.id)}" title="Remover" aria-label="Remover conta ${escapar(c.nome)}">${icone('trash-2')}</button></div>`,
    )
    .join('');
  document.getElementById('listaCategorias').innerHTML = TIPOS_CATEGORIA.map(
    (tipo) => {
      const itens = estado.categorias.filter((c) => c.tipo === tipo);
      const linhas = itens
        .map(
          (c) =>
            `<div class="linha-simples"><span class="texto"><strong>${icone(iconeCategoria(c.nome))}${escapar(c.nome)}</strong></span><button type="button" class="botao botao-icone botao-discreto" data-remover-categoria="${escapar(c.id)}" title="Remover" aria-label="Remover categoria ${escapar(c.nome)}">${icone('trash-2')}</button></div>`,
        )
        .join('');
      return `<p class="subtitulo-grupo">${tipo === 'receita' ? 'Receitas' : 'Despesas'}</p>${linhas || '<p class="ajuda">Nenhuma categoria.</p>'}`;
    },
  ).join('');
}
