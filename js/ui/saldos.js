function linhaSaldo(nome, valor) {
  return `<div class="linha-simples"><span class="texto"><strong>${escapar(nome)}</strong></span><span class="valor-simples">${moeda(valor)}</span></div>`;
}

function renderizarSaldos() {
  const fim = fimDoMes(mesReferencia);
  document.getElementById('tituloSaldos').textContent =
    `Saldos em ${formatarDataLonga(fim)}`;
  const saldos = saldosPorConta(fim);
  const alvo = document.getElementById('listaSaldos');
  if (!saldos.length) {
    alvo.innerHTML =
      '<div class="vazio"><span>Nenhuma conta cadastrada.</span></div>';
    return;
  }
  const emContas = saldos.reduce((soma, item) => soma + item.saldo, 0);
  const linhas = saldos.map(({ conta, saldo }) =>
    linhaSaldo(conta.nome, saldo),
  );
  if (estado.metas.length) {
    const emMetas = saldoDasMetas(fim);
    linhas.push(linhaSaldo('Metas e reservas', emMetas));
    linhas.push(linhaSaldo('Patrimônio total', emContas + emMetas));
  }
  alvo.innerHTML = linhas.join('');
}
