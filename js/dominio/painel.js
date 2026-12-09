const BLOCOS_PAINEL = [
  { id: 'avisos', nome: 'Avisos' },
  { id: 'saldos', nome: 'Saldos por conta' },
  { id: 'categorias-despesa', nome: 'Despesas por categoria' },
  { id: 'evolucao', nome: 'Evolução do saldo' },
  { id: 'receitas-despesas', nome: 'Receitas x despesas' },
];

const LARGOS_PADRAO = ['evolucao'];

function painelPadrao() {
  return {
    ordem: BLOCOS_PAINEL.map((b) => b.id),
    ocultos: [],
    largos: [...LARGOS_PADRAO],
  };
}

function normalizarPainel(dados) {
  const ids = BLOCOS_PAINEL.map((b) => b.id);
  const filtrar = (lista) =>
    Array.isArray(lista)
      ? [...new Set(lista.filter((id) => ids.includes(id)))]
      : null;
  const ordem = [
    ...new Set([...(filtrar(dados && dados.ordem) || []), ...ids]),
  ];
  const ocultos = filtrar(dados && dados.ocultos) || [];
  const largos = filtrar(dados && dados.largos) || [...LARGOS_PADRAO];
  return { ordem, ocultos, largos };
}
