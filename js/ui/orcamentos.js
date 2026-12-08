function renderizarOrcamentos() {
  const alvo = document.getElementById('listaOrcamentos');
  const despesas = estado.categorias.filter((c) => c.tipo === 'despesa');
  if (!despesas.length) {
    alvo.innerHTML =
      '<div class="vazio"><span>Cadastre categorias de despesa para definir limites.</span></div>';
    return;
  }
  const gastos = new Map();
  lancamentosDoMes(mesReferencia)
    .filter((l) => l.tipo === 'despesa')
    .forEach((l) => {
      gastos.set(l.categoriaId, (gastos.get(l.categoriaId) || 0) + l.valor);
    });
  alvo.innerHTML = despesas
    .map((c) => {
      const limite = estado.orcamentos[c.id] || 0;
      const gasto = gastos.get(c.id) || 0;
      const percentual = limite ? (gasto / limite) * 100 : 0;
      let classe = '';
      let texto = `${moeda(gasto)} gastos, sem limite definido`;
      if (limite && gasto > limite) {
        classe = 'alerta';
        texto = `Estourado em ${moeda(gasto - limite)}`;
      } else if (limite) {
        classe = percentual >= 80 ? 'atencao' : '';
        texto = `${moeda(gasto)} de ${moeda(limite)} usados`;
      }
      const valorEntrada = limite
        ? (limite / 100).toFixed(2).replace('.', ',')
        : '';
      return `<div class="orcamento">
<div class="orcamento-topo">
<span class="orcamento-nome">${icone(iconeCategoria(c.nome))}${escapar(c.nome)}</span>
<input class="entrada entrada-mono orcamento-entrada" data-orcamento="${escapar(c.id)}" value="${valorEntrada}" placeholder="Sem limite" inputmode="decimal" autocomplete="off" aria-label="Limite mensal de ${escapar(c.nome)}">
</div>
<div class="barra-trilho"><div class="barra-preenchimento ${classe}" style="width:${Math.min(100, percentual).toFixed(1)}%"></div></div>
<span class="ajuda texto-orcamento ${classe}">${texto}</span>
</div>`;
    })
    .join('');
}
