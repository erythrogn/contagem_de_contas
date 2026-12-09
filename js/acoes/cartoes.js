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
  const { saldo } = faturaDoMes(cartao, mesReferencia);
  if (saldo <= 0) {
    notificar('Esta fatura já está quitada.');
    return;
  }
  if (
    !confirm(
      `Pagar ${moeda(saldo)} da fatura de ${rotuloMes(mesReferencia)} do ${cartao.nome}, debitando de ${origem.nome}?`,
    )
  )
    return;
  const data =
    mesReferencia === mesAtualIso() ? hojeIso() : fimDoMes(mesReferencia);
  estado.lancamentos.push({
    id: novoId(),
    descricao: `Pagamento de fatura ${cartao.nome}`.slice(0, 80),
    valor: saldo,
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

function identificarCartaoDoPagamento(l, cartoes) {
  const descricao = l.descricao.toLocaleLowerCase('pt-BR');
  if (/pagamento|fatura/.test(descricao)) {
    const porNome = cartoes.find((c) =>
      descricao.includes(c.nome.toLocaleLowerCase('pt-BR')),
    );
    if (porNome) return porNome;
  }
  if (/fatura/.test(descricao) && cartoes.length === 1) return cartoes[0];
  return null;
}

function migrarPagamentosDeFatura() {
  const cartoes = estado.contas.filter(ehCartao);
  const pares = estado.lancamentos.reduce((lista, l) => {
    if (l.tipo !== 'despesa' || contaEhCartao(l.contaId)) return lista;
    const cartao = identificarCartaoDoPagamento(l, cartoes);
    if (cartao) lista.push({ lancamento: l, cartao });
    return lista;
  }, []);
  if (!pares.length) {
    notificar(
      'Nenhum pagamento de fatura lançado como despesa foi encontrado.',
    );
    return;
  }
  const total = somaValores(pares.map((p) => p.lancamento));
  if (
    !confirm(
      `Converter ${pares.length} lançamento(s) de ${moeda(total)} em transferências para o cartão correspondente? Eles deixam de contar como despesa e passam a abater a fatura.`,
    )
  )
    return;
  pares.forEach(({ lancamento, cartao }) => {
    converterEmTransferencia(lancamento, cartao.id);
    lancamento.pagamentoFatura = true;
  });
  atualizarTudo();
  notificar(
    `${pares.length} pagamento(s) convertido(s) em transferência para o cartão.`,
  );
}
