function renderizarResumo() {
  const fim = fimDoMes(mesReferencia);
  const saldoContas = saldosPorConta(fim).reduce(
    (soma, item) => soma + item.saldo,
    0,
  );
  const emMetas = saldoDasMetas(fim);
  const lancamentos = lancamentosDoMes(mesReferencia);
  const { receitas, despesas } = totalDe(lancamentos);
  const divisao = divisaoDespesas(lancamentos);
  const pendentes = pendentesDoMes(mesReferencia);
  const estourados = orcamentosEstourados(mesReferencia);
  document.getElementById('resumoSaldo').textContent = moeda(saldoContas);
  document.getElementById('resumoSaldoAjuda').textContent =
    `Em metas ${moeda(emMetas)} · patrimônio ${moeda(saldoContas + emMetas)}`;
  document.getElementById('resumoReceitas').textContent = moeda(receitas);
  document.getElementById('resumoDespesas').textContent = moeda(despesas);
  document.getElementById('resumoDespesasAjuda').textContent =
    `Débito ${moeda(divisao.debito)} · Crédito ${moeda(divisao.credito)} · orçamentos estourados: ${estourados}`;
  document.getElementById('resumoResultado').textContent = moeda(
    receitas - despesas,
  );
  document.getElementById('resumoPendencias').textContent =
    `A pagar ${moeda(pendentes.pagar)} · a receber ${moeda(pendentes.receber)}`;
}
