function opcoesContasBancarias() {
  return estado.contas
    .filter((c) => !ehCartao(c))
    .map((c) => `<option value="${escapar(c.id)}">${escapar(c.nome)}</option>`)
    .join('');
}

function linhaMovimento(movimento) {
  const rotulo = movimento.tipo === 'guardar' ? 'Guardado' : 'Retirado';
  const conta = movimento.contaId ? ` · ${nomeConta(movimento.contaId)}` : '';
  return `<li>${formatarDataCurta(movimento.data)} · ${rotulo} ${moeda(movimento.valor)}${escapar(conta)}</li>`;
}

function renderizarCoberturaReserva() {
  const alvo = document.getElementById('coberturaReserva');
  if (!estado.metas.some((m) => m.reserva)) {
    alvo.textContent =
      'Marque uma meta como reserva de emergência para ver quantos meses de despesas ela cobre.';
    return;
  }
  const dados = coberturaReserva(mesAtualIso());
  if (!dados.media) {
    alvo.textContent = `Reserva atual ${moeda(dados.total)}. Sem despesas nos últimos 3 meses para calcular a cobertura.`;
    return;
  }
  alvo.textContent = `Reserva atual ${moeda(dados.total)} · média de despesas ${moeda(dados.media)} por mês · cobre ${dados.meses.toFixed(1).replace('.', ',')} meses (ideal: ${MESES_RESERVA_IDEAL} meses)`;
}

function renderizarMetas() {
  const alvo = document.getElementById('listaMetas');
  const selecaoConta = document.getElementById('campoContaMeta');
  const contaAnterior = selecaoConta.value;
  selecaoConta.innerHTML = opcoesContasBancarias();
  if (contaAnterior) selecaoConta.value = contaAnterior;
  if (!estado.metas.length) {
    alvo.innerHTML = `<div class="vazio">${icone('piggy-bank')}<span>Crie uma meta para começar a guardar dinheiro.</span></div>`;
    renderizarCoberturaReserva();
    return;
  }
  const contas = opcoesContasBancarias();
  alvo.innerHTML = estado.metas
    .map((m) => {
      const percentual = Math.min(100, (m.atual / m.alvo) * 100);
      const concluida = m.atual >= m.alvo;
      const selo = m.reserva ? '<span class="badge">Reserva</span>' : '';
      const movimentos = (m.movimentos || [])
        .slice()
        .sort((a, b) => b.data.localeCompare(a.data))
        .slice(0, 3);
      const historico = movimentos.length
        ? `<ul class="lista-movimentos">${movimentos.map(linhaMovimento).join('')}</ul>`
        : '';
      return `<div class="meta">
<div class="meta-topo"><span class="meta-nome">${icone('target')}${escapar(m.nome)}${selo}</span><div class="acoes-linha"><button type="button" class="botao botao-icone botao-discreto" data-meta-editar="${escapar(m.id)}" title="Editar meta" aria-label="Editar meta ${escapar(m.nome)}">${icone('pencil')}</button><button type="button" class="botao botao-icone botao-discreto" data-meta-remover="${escapar(m.id)}" title="Excluir meta" aria-label="Excluir meta ${escapar(m.nome)}">${icone('trash-2')}</button></div></div>
<div class="barra-trilho"><div class="barra-preenchimento" style="width:${percentual.toFixed(1)}%"></div></div>
<div class="meta-rodape"><span class="mono">${moeda(m.atual)} de ${moeda(m.alvo)}</span><span>${concluida ? 'Meta concluída' : `${percentual.toFixed(0)}% · faltam ${moeda(m.alvo - m.atual)}`}</span></div>
<form class="meta-depositar" data-meta="${escapar(m.id)}" novalidate>
<input class="entrada entrada-mono" name="valor" inputmode="decimal" placeholder="Valor (R$)" autocomplete="off" aria-label="Valor para ${escapar(m.nome)}">
<select class="entrada" name="operacao" aria-label="Guardar ou retirar de ${escapar(m.nome)}"><option value="guardar">Guardar</option><option value="retirar">Retirar</option></select>
<select class="entrada" name="conta" aria-label="Conta de ${escapar(m.nome)}">${contas}</select>
<button type="submit" class="botao">Confirmar</button>
</form>
${historico}
</div>`;
    })
    .join('');
  renderizarCoberturaReserva();
}
