function renderizarResumo() {
  const fim = fimDoMes(mesReferencia);
  const saldoTotal = saldosPorConta(fim).reduce(
    (soma, item) => soma + item.saldo,
    0,
  );
  const { receitas, despesas } = totalDe(lancamentosDoMes(mesReferencia));
  const pendentes = pendentesDoMes(mesReferencia);
  document.getElementById('resumoSaldo').textContent = moeda(saldoTotal);
  document.getElementById('resumoSaldoAjuda').textContent =
    `Posição em ${formatarDataLonga(fim)} (somente pagos)`;
  document.getElementById('resumoReceitas').textContent = moeda(receitas);
  document.getElementById('resumoDespesas').textContent = moeda(despesas);
  document.getElementById('resumoResultado').textContent = moeda(
    receitas - despesas,
  );
  document.getElementById('resumoPendencias').textContent =
    `A pagar ${moeda(pendentes.pagar)} · a receber ${moeda(pendentes.receber)}`;
}
