function renderizarSaldos() {
  const fim = fimDoMes(mesReferencia);
  document.getElementById('tituloSaldos').textContent =
    `Saldos em ${formatarDataLonga(fim)}`;
  const alvo = document.getElementById('listaSaldos');
  alvo.innerHTML =
    saldosPorConta(fim)
      .map(
        ({ conta, saldo }) =>
          `<div class="linha-simples"><span class="texto"><strong>${escapar(conta.nome)}</strong></span><span class="valor-simples">${moeda(saldo)}</span></div>`,
      )
      .join('') ||
    '<div class="vazio"><span>Nenhuma conta cadastrada.</span></div>';
}
