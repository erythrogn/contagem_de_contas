function contaBancariaPadrao() {
  return estado.contas.find((c) => !ehCartao(c)) || null;
}

function pagarFatura(cartaoId) {
  const cartao = estado.contas.find((c) => c.id === cartaoId);
  if (!cartao || !ehCartao(cartao)) return;
  const origem = contaBancariaPadrao();
  if (!origem) {
    notificar('Cadastre uma conta bancária para pagar a fatura.');
    return;
  }
  const fatura = faturaDoMes(cartao, mesReferencia);
  if (fatura.aberto <= 0) {
    notificar('Não há valores em aberto nesta fatura.');
    return;
  }
  if (
    !confirm(
      `Pagar ${moeda(fatura.aberto)} da fatura de ${rotuloMes(mesReferencia)} do ${cartao.nome}, debitando de ${origem.nome}?`,
    )
  )
    return;
  const data =
    mesReferencia === mesAtualIso() ? hojeIso() : fimDoMes(mesReferencia);
  fatura.lancamentos.forEach((l) => {
    l.pago = true;
  });
  estado.lancamentos.push({
    id: novoId(),
    descricao: `Pagamento de fatura ${cartao.nome}`.slice(0, 80),
    valor: fatura.aberto,
    data,
    tipo: 'transferencia',
    contaId: origem.id,
    contaDestinoId: cartao.id,
    categoriaId: null,
    pago: true,
    recorrenciaId: null,
    parcela: null,
    pagamentoFatura: true,
  });
  atualizarTudo();
  notificar(`Fatura paga. Limite liberado em ${cartao.nome}.`);
}
