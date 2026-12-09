function lancamentosFiltrados() {
  const texto = document
    .getElementById('filtroTexto')
    .value.trim()
    .toLocaleLowerCase('pt-BR');
  const tipo = document.getElementById('filtroTipo').value;
  const conta = document.getElementById('filtroConta').value;
  const categoria = document.getElementById('filtroCategoria').value;
  const forma = document.getElementById('filtroForma').value;
  return lancamentosDoMes(mesReferencia)
    .filter(
      (l) =>
        (!texto || l.descricao.toLocaleLowerCase('pt-BR').includes(texto)) &&
        (!tipo || l.tipo === tipo) &&
        (!conta || l.contaId === conta || l.contaDestinoId === conta) &&
        (!categoria || l.categoriaId === categoria) &&
        (!forma ||
          (l.tipo === 'despesa' &&
            (forma === 'credito') === lancamentoNoCartao(l))),
    )
    .sort(
      (a, b) =>
        b.data.localeCompare(a.data) ||
        a.descricao.localeCompare(b.descricao, 'pt-BR'),
    );
}

function rotuloForma(l) {
  if (l.parcela) return `Parcelado ${l.parcela.numero}/${l.parcela.total}`;
  return l.recorrenciaId ? 'Recorrente' : 'À vista';
}

function subtituloLancamento(l) {
  if (l.tipo === 'transferencia')
    return `${nomeConta(l.contaId)} para ${nomeConta(l.contaDestinoId)}`;
  const partes = [nomeCategoria(l.categoriaId), nomeConta(l.contaId)];
  if (l.tipo === 'despesa')
    partes.push(lancamentoNoCartao(l) ? 'Crédito' : 'Débito', rotuloForma(l));
  else if (l.recorrenciaId) partes.push('Recorrente');
  if (l.interno)
    partes.push(`${rotuloInterno(l.interno)} (não entra no resultado)`);
  return partes.join(' · ');
}

function renderizarListaLancamentos() {
  const lista = lancamentosFiltrados();
  document.getElementById('contadorLancamentos').textContent = String(
    lista.length,
  );
  const { receitas, despesas } = totalDe(lista);
  document.getElementById('totaisLancamentos').textContent =
    `Receitas ${moeda(receitas)} · Despesas ${moeda(despesas)} · Resultado ${moeda(receitas - despesas)}`;
  const alvo = document.getElementById('listaLancamentos');
  if (!lista.length) {
    alvo.innerHTML = `<div class="vazio">${icone('calendar')}<span>Nenhum lançamento encontrado neste mês.</span></div>`;
    return;
  }
  alvo.innerHTML = lista
    .map((l) => {
      const status = statusLancamento(l);
      const sinal =
        l.tipo === 'receita' ? '+ ' : l.tipo === 'despesa' ? '- ' : '';
      const rotuloPagar = l.pago ? 'Marcar como pendente' : 'Marcar como pago';
      const botaoPagar = lancamentoNoCartao(l)
        ? ''
        : `<button type="button" class="botao botao-icone botao-discreto" data-acao="pagar" data-id="${escapar(l.id)}" title="${rotuloPagar}" aria-label="${rotuloPagar}">${icone(l.pago ? 'circle-check' : 'circle')}</button>`;
      return `
<article class="linha-lancamento ${status}">
<time class="data-lancamento" datetime="${escapar(l.data)}">${formatarDataCurta(l.data)}</time>
<div class="texto-lancamento"><strong>${escapar(l.descricao)}</strong><span class="ajuda">${escapar(subtituloLancamento(l))}</span></div>
<div class="coluna-valor"><span class="valor-lancamento ${l.tipo}">${sinal}${moeda(l.valor)}</span><span class="status status-${status}">${rotuloStatus(status)}</span></div>
<div class="acoes-linha nao-imprimir">
${botaoPagar}
<button type="button" class="botao botao-icone botao-discreto" data-acao="editar" data-id="${escapar(l.id)}" title="Editar" aria-label="Editar lançamento">${icone('pencil')}</button>
<button type="button" class="botao botao-icone botao-discreto" data-acao="excluir" data-id="${escapar(l.id)}" title="Excluir" aria-label="Excluir lançamento">${icone('trash-2')}</button>
</div>
</article>`;
    })
    .join('');
}
