function renderizarCartoes() {
  const alvo = document.getElementById('listaCartoes');
  const cartoes = resumoCartoes();
  if (!cartoes.length) {
    alvo.innerHTML = `<div class="vazio">${icone('credit-card')}<span>Nenhum cartão cadastrado. Cadastre um cartão em Contas.</span></div>`;
    return;
  }
  alvo.innerHTML = cartoes
    .map(({ conta, usado, disponivel, percentual }) => {
      const classe =
        percentual >= 90 ? 'alerta' : percentual >= 70 ? 'atencao' : '';
      return `<div class="barra-item">
<div class="barra-cabecalho"><span>${escapar(conta.nome)}</span><span>${moeda(usado)} de ${moeda(conta.limite)}</span></div>
<div class="barra-trilho"><div class="barra-preenchimento ${classe}" style="width: ${percentual.toFixed(1)}%"></div></div>
<span class="ajuda">Disponível ${moeda(disponivel)}</span>
</div>`;
    })
    .join('');
}
