function atualizarFormularioConta() {
  const cartao = document.getElementById('campoTipoConta').value === 'cartao';
  const campo = document.getElementById('campoSaldoInicial');
  campo.placeholder = cartao ? 'Limite do cartão (R$)' : 'Saldo inicial (R$)';
  campo.setAttribute(
    'aria-label',
    cartao ? 'Limite do cartão' : 'Saldo inicial',
  );
}

function renderizarGerenciamento() {
  document.getElementById('listaContas').innerHTML = estado.contas
    .map((c) => {
      const cartao = ehCartao(c);
      const detalhe = cartao
        ? `Cartão de crédito · limite ${moeda(c.limite)}`
        : `Conta · saldo inicial ${moeda(c.saldoInicial)}`;
      const editar = cartao
        ? `<button type="button" class="botao botao-icone botao-discreto" data-editar-limite="${escapar(c.id)}" title="Editar limite" aria-label="Editar limite de ${escapar(c.nome)}">${icone('pencil')}</button>`
        : '';
      return `<div class="linha-simples"><span class="texto"><strong>${escapar(c.nome)}</strong><span class="ajuda">${detalhe}</span></span><div class="acoes-linha">${editar}<button type="button" class="botao botao-icone botao-discreto" data-remover-conta="${escapar(c.id)}" title="Remover" aria-label="Remover conta ${escapar(c.nome)}">${icone('trash-2')}</button></div></div>`;
    })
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
