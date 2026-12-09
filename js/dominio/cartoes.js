function ehCartao(conta) {
  return conta.tipo === 'cartao';
}

function contaEhCartao(contaId) {
  const conta = estado.contas.find((c) => c.id === contaId);
  return Boolean(conta && ehCartao(conta));
}

function lancamentoNoCartao(l) {
  return l.tipo === 'despesa' && contaEhCartao(l.contaId);
}

function somaValores(lista) {
  return lista.reduce((total, l) => total + l.valor, 0);
}

function despesasDoCartao(conta) {
  return estado.lancamentos.filter(
    (l) => l.tipo === 'despesa' && l.contaId === conta.id,
  );
}

function ehRecorrente(l) {
  return Boolean(l.recorrenciaId && !l.parcela);
}

function contaNoLimite(l) {
  return !ehRecorrente(l) || l.data <= fimDoMes(mesReferencia);
}

function creditosDoCartao(conta, dentroDoPeriodo) {
  return estado.lancamentos.reduce((total, l) => {
    if (!l.pago || !dentroDoPeriodo(l.data)) return total;
    if (l.tipo === 'transferencia' && l.contaDestinoId === conta.id)
      return total + l.valor;
    if (l.tipo === 'transferencia' && l.contaId === conta.id)
      return total - l.valor;
    if (l.tipo === 'receita' && l.contaId === conta.id) return total + l.valor;
    return total;
  }, 0);
}

function faturaDoMes(conta, mes) {
  const inicio = `${mes}-01`;
  const fim = fimDoMes(mes);
  const dentro = (data) => data >= inicio && data <= fim;
  const compras = despesasDoCartao(conta).filter((l) => dentro(l.data));
  const total = somaValores(compras);
  const pagamentos = creditosDoCartao(conta, dentro);
  return { total, pagamentos, saldo: total - pagamentos, lancamentos: compras };
}

function faturaQuitada(conta, mes) {
  return faturaDoMes(conta, mes).saldo <= 0;
}

function composicaoCartao(conta) {
  const inicio = `${mesReferencia}-01`;
  const fim = fimDoMes(mesReferencia);
  const naLimite = despesasDoCartao(conta).filter(contaNoLimite);
  const anteriores = somaValores(naLimite.filter((l) => l.data < inicio));
  const doMes = somaValores(
    naLimite.filter((l) => l.data >= inicio && l.data <= fim),
  );
  const futuras = somaValores(naLimite.filter((l) => l.data > fim));
  const pagamentos = creditosDoCartao(conta, () => true);
  const usado = anteriores + doMes + futuras - pagamentos;
  return { anteriores, doMes, futuras, pagamentos, usado };
}

function usadoNoCartao(contaId) {
  const conta = estado.contas.find((c) => c.id === contaId);
  return conta ? composicaoCartao(conta).usado : 0;
}

function resumoCartoes() {
  return estado.contas.filter(ehCartao).map((conta) => {
    const composicao = composicaoCartao(conta);
    const limite = conta.limite || 0;
    const disponivel = limite - composicao.usado;
    const percentual = limite
      ? Math.min(100, Math.max(0, (composicao.usado / limite) * 100))
      : 0;
    const fatura = faturaDoMes(conta, mesReferencia);
    return { conta, ...composicao, disponivel, percentual, fatura };
  });
}

function divisaoDespesas(lista) {
  return lista
    .filter((l) => l.tipo === 'despesa' && !l.interno)
    .reduce(
      (total, l) => {
        if (lancamentoNoCartao(l)) total.credito += l.valor;
        else total.debito += l.valor;
        return total;
      },
      { debito: 0, credito: 0 },
    );
}
