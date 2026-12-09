function renderizarCartoes() {
  const alvo = document.getElementById('listaCartoes');
  const cartoes = resumoCartoes();
  if (!cartoes.length) {
    alvo.innerHTML = `<div class="vazio">${icone('credit-card')}<span>Nenhum cartão cadastrado. Cadastre um cartão em Contas.</span></div>`;
    return;
  }
  const mes = rotuloMes(mesReferencia);
  alvo.innerHTML =
    cartoes
      .map(
        ({
          conta,
          usado,
          disponivel,
          percentual,
          anteriores,
          doMes,
          futuras,
          pagamentos,
          fatura,
        }) => {
          const classe =
            percentual >= 90 ? 'alerta' : percentual >= 70 ? 'atencao' : '';
          const acao =
            fatura.saldo > 0
              ? `<button type="button" class="botao botao-discreto" data-pagar-fatura="${escapar(conta.id)}">${icone('banknote')}<span>Pagar fatura de ${moeda(fatura.saldo)}</span></button>`
              : '<span class="ajuda">Fatura do mês quitada</span>';
          return `<div class="barra-item">
<div class="barra-cabecalho"><span>${escapar(conta.nome)}</span><span>${moeda(usado)} de ${moeda(conta.limite)}</span></div>
<div class="barra-trilho"><div class="barra-preenchimento ${classe}" style="width: ${percentual.toFixed(1)}%"></div></div>
<span class="ajuda">Disponível ${moeda(disponivel)}</span>
<dl class="composicao-cartao">
<div><dt>Fatura de ${mes}</dt><dd>${moeda(fatura.total)}</dd></div>
<div><dt>Pagamentos no mês</dt><dd>${moeda(fatura.pagamentos)}</dd></div>
<div><dt>Saldo devedor da fatura</dt><dd>${moeda(fatura.saldo)}</dd></div>
<div><dt>Compras anteriores</dt><dd>${moeda(anteriores)}</dd></div>
<div><dt>Compras do mês no limite</dt><dd>${moeda(doMes)}</dd></div>
<div><dt>Parcelas futuras</dt><dd>${moeda(futuras)}</dd></div>
<div><dt>Pagamentos recebidos (total)</dt><dd>${moeda(pagamentos)}</dd></div>
</dl>
<div class="acoes-cartao">${acao}</div>
</div>`;
        },
      )
      .join('') +
    `<div class="acoes-cartao"><button type="button" class="botao botao-discreto" data-migrar-faturas>${icone('repeat')}<span>Converter pagamentos antigos de fatura</span></button></div>` +
    '<p class="ajuda">Cada compra entra no limite até que pagamentos a cubram. Pagar a fatura cria a transferência da conta bancária para o cartão e libera o limite.</p>';
}
