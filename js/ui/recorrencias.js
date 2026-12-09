function detalheRecorrencia(r) {
  if (r.modo === 'parcelado') return `Parcelado em ${r.total}x`;
  if (r.total)
    return `Mensal até ${rotuloMes(deslocarMes(r.inicio, r.total - 1))}`;
  return 'Mensal, sem data final';
}

function renderizarRecorrencias() {
  const alvo = document.getElementById('listaRecorrencias');
  if (!estado.recorrencias.length) {
    alvo.innerHTML = `<div class="vazio">${icone('repeat')}<span>Nenhuma recorrência. Use "Repetição" no formulário para cadastrar aluguel, assinaturas ou parcelas.</span></div>`;
    return;
  }
  const duplicadas = recorrenciasDuplicadas().length;
  const aviso = duplicadas
    ? `<div class="acoes-cartao"><span class="ajuda">Existem ${duplicadas} recorrência(s) duplicada(s).</span><button type="button" class="botao botao-discreto" data-limpar-duplicadas>${icone('trash-2')}<span>Remover duplicadas</span></button></div>`
    : '';
  alvo.innerHTML =
    aviso +
    estado.recorrencias
      .map((r) => {
        const lancados = estado.lancamentos.filter(
          (l) => l.recorrenciaId === r.id,
        );
        const pagos = lancados.filter(
          (l) => statusLancamento(l) === 'pago',
        ).length;
        return `<div class="linha-simples">
<span class="texto"><strong>${escapar(r.descricao)}</strong><span class="ajuda">${escapar(detalheRecorrencia(r))} · dia ${r.diaDoMes} · ${moeda(r.valor)} · ${pagos} de ${lancados.length} pagos</span></span>
<button type="button" class="botao botao-icone botao-discreto" data-recorrencia-remover="${escapar(r.id)}" title="Excluir recorrência" aria-label="Excluir recorrência ${escapar(r.descricao)}">${icone('trash-2')}</button>
</div>`;
      })
      .join('');
}
