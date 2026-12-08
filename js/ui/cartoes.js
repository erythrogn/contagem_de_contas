function renderizarCartoes() {
  const alvo = document.getElementById('listaCartoes');
  const cartoes = resumoCartoes();
  if (!cartoes.length) {
    alvo.innerHTML = `<div class="vazio">${icone('credit-card')}<span>Nenhum cartão cadastrado. Cadastre um cartão em Contas.</span></div>`;
    return;
  }
  alvo.innerHTML =
    cartoes
      .map(
        ({
          conta,
          usado,
          disponivel,
          percentual,
          anteriores,
          futuras,
          pagamentos,
          fatura,
        }) => {
          const classe =
            percentual >= 90 ? 'alerta' : percentual >= 70 ? 'atencao' : '';
          const acao =
            fatura.aberto > 0
              ? `<button type="button" class="botao botao-discreto" data-pagar-fatura="${escapar(conta.id)}">${icone('banknote')}<span>Pagar fatura</span></button>`
              : '<span class="ajuda">Fatura do mês paga</span>';
          return `<div class="barra-item">
<div class="barra-cabecalho"><span>${escapar(conta.nome)}</span><span>${moeda(usado)} de ${moeda(conta.limite)}</span></div>
<div class="barra-trilho"><div class="barra-preenchimento ${classe}" style="width: ${percentual.toFixed(1)}%"></div></div>
<span class="ajuda">Disponível ${moeda(disponivel)}</span>
<dl class="composicao-cartao">
<div><dt>Fatura de ${rotuloMes(mesReferencia)}</dt><dd>${moeda(fatura.total)}</dd></div>
<div><dt>Em aberto na fatura</dt><dd>${moeda(fatura.aberto)}</dd></div>
<div><dt>Parcelas futuras em aberto</dt><dd>${moeda(futuras)}</dd></div>
<div><dt>Compras anteriores em aberto</dt><dd>${moeda(anteriores)}</dd></div>
<div><dt>Pagamentos recebidos</dt><dd>${moeda(pagamentos)}</dd></div>
</dl>
<div class="acoes-cartao">${acao}</div>
</div>`;
        },
      )
      .join('') +
    '<p class="ajuda">Compras entram no limite até a fatura ser paga. Pagar a fatura debita a conta bancária e libera o limite.</p>';
}
