function ehCartao(conta) {
  return conta.tipo === 'cartao';
}

function usadoNoCartao(contaId) {
  return estado.lancamentos
    .filter((l) => l.contaId === contaId && l.tipo === 'despesa' && !l.pago)
    .reduce((total, l) => total + l.valor, 0);
}

function resumoCartoes() {
  return estado.contas.filter(ehCartao).map((conta) => {
    const limite = conta.limite || 0;
    const usado = usadoNoCartao(conta.id);
    const disponivel = limite - usado;
    const percentual = limite ? Math.min(100, (usado / limite) * 100) : 0;
    return { conta, usado, disponivel, percentual };
  });
}

function valorPendenteDaCompra(lancamento, repeticao) {
  if (lancamento.tipo !== 'despesa') return 0;
  if (repeticao.modo !== 'parcelado')
    return lancamento.pago ? 0 : lancamento.valor;
  const inicio = lancamento.data.slice(0, 7);
  const { base, ultima } = dividirParcelas(lancamento.valor, repeticao.total);
  let pendente = 0;
  for (let k = 0; k < repeticao.total; k++) {
    const quitada =
      k === 0 ? lancamento.pago : deslocarMes(inicio, k) < mesAtualIso();
    if (!quitada) pendente += k === repeticao.total - 1 ? ultima : base;
  }
  return pendente;
}
