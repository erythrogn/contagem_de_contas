function rotuloTipo(tipo) {
  if (tipo === 'receita') return 'Receita';
  if (tipo === 'despesa') return 'Despesa';
  return 'Transferência';
}

function saldosPorConta(ate) {
  const mapa = new Map(estado.contas.map((c) => [c.id, c.saldoInicial]));
  const ajustar = (id, valor) => {
    if (mapa.has(id)) mapa.set(id, mapa.get(id) + valor);
  };
  estado.lancamentos.forEach((l) => {
    if (!l.pago || l.data > ate) return;
    if (l.tipo === 'receita') ajustar(l.contaId, l.valor);
    else if (l.tipo === 'despesa') ajustar(l.contaId, -l.valor);
    else {
      ajustar(l.contaId, -l.valor);
      ajustar(l.contaDestinoId, l.valor);
    }
  });
  return estado.contas
    .filter((conta) => !ehCartao(conta))
    .map((conta) => ({ conta, saldo: mapa.get(conta.id) }));
}

function lancamentosDoMes(mes) {
  return estado.lancamentos.filter((l) => l.data.startsWith(`${mes}-`));
}

function gastosPorCategoria(mes) {
  const gastos = new Map();
  lancamentosDoMes(mes)
    .filter((l) => l.tipo === 'despesa' && !l.interno)
    .forEach((l) => {
      gastos.set(l.categoriaId, (gastos.get(l.categoriaId) || 0) + l.valor);
    });
  return gastos;
}

function orcamentosEstourados(mes) {
  const gastos = gastosPorCategoria(mes);
  return estado.categorias.filter(
    (c) =>
      c.tipo === 'despesa' &&
      estado.orcamentos[c.id] &&
      (gastos.get(c.id) || 0) > estado.orcamentos[c.id],
  ).length;
}

function totalDe(lista) {
  return lista.reduce(
    (total, l) => {
      if (l.interno) return total;
      if (l.tipo === 'receita') total.receitas += l.valor;
      else if (l.tipo === 'despesa') total.despesas += l.valor;
      return total;
    },
    { receitas: 0, despesas: 0 },
  );
}

function pendentesDoMes(mes) {
  return lancamentosDoMes(mes).reduce(
    (total, l) => {
      if (
        l.pago ||
        l.interno ||
        l.tipo === 'transferencia' ||
        lancamentoNoCartao(l)
      )
        return total;
      if (l.tipo === 'receita') total.receber += l.valor;
      else total.pagar += l.valor;
      return total;
    },
    { pagar: 0, receber: 0 },
  );
}

function statusLancamento(lancamento) {
  if (lancamentoNoCartao(lancamento)) {
    const conta = estado.contas.find((c) => c.id === lancamento.contaId);
    return faturaQuitada(conta, lancamento.data.slice(0, 7))
      ? 'pago'
      : 'credito';
  }
  if (lancamento.pago) return 'pago';
  return lancamento.data < hojeIso() ? 'atrasado' : 'pendente';
}

function rotuloStatus(status) {
  if (status === 'credito') return 'No crédito';
  if (status === 'pago') return 'Pago';
  if (status === 'atrasado') return 'Atrasado';
  return 'Pendente';
}

function nomeCategoria(id) {
  const categoria = estado.categorias.find((c) => c.id === id);
  return categoria ? categoria.nome : 'Sem categoria';
}

function nomeConta(id) {
  const conta = estado.contas.find((c) => c.id === id);
  return conta ? conta.nome : 'Conta removida';
}
