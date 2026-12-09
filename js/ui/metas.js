function renderizarMetas() {
  const alvo = document.getElementById('listaMetas');
  if (!estado.metas.length) {
    alvo.innerHTML = `<div class="vazio">${icone('piggy-bank')}<span>Crie uma meta para começar a guardar dinheiro.</span></div>`;
    return;
  }
  alvo.innerHTML = estado.metas
    .map((m) => {
      const percentual = Math.min(100, (m.atual / m.alvo) * 100);
      const concluida = m.atual >= m.alvo;
      return `<div class="meta">
<div class="meta-topo"><span class="meta-nome">${icone('target')}${escapar(m.nome)}</span><div class="acoes-linha"><button type="button" class="botao botao-icone botao-discreto" data-meta-editar="${escapar(m.id)}" title="Editar meta" aria-label="Editar meta ${escapar(m.nome)}">${icone('pencil')}</button><button type="button" class="botao botao-icone botao-discreto" data-meta-remover="${escapar(m.id)}" title="Excluir meta" aria-label="Excluir meta ${escapar(m.nome)}">${icone('trash-2')}</button></div></div>
<div class="barra-trilho"><div class="barra-preenchimento" style="width:${percentual.toFixed(1)}%"></div></div>
<div class="meta-rodape"><span class="mono">${moeda(m.atual)} de ${moeda(m.alvo)}</span><span>${concluida ? 'Meta concluída' : `${percentual.toFixed(0)}% · faltam ${moeda(m.alvo - m.atual)}`}</span></div>
<form class="meta-depositar" data-meta="${escapar(m.id)}" novalidate>
<input class="entrada entrada-mono" name="valor" inputmode="decimal" placeholder="Valor para guardar" autocomplete="off" aria-label="Valor para guardar em ${escapar(m.nome)}">
<button type="submit" class="botao">Guardar</button>
</form>
</div>`;
    })
    .join('');
}
