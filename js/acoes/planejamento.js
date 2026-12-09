function alterarOrcamento(evento) {
  const campo = evento.target;
  const id = campo.dataset.orcamento;
  if (!id) return;
  const valor = campo.value.trim() ? lerValor(campo.value) : 0;
  if (!Number.isFinite(valor) || valor < 0) {
    notificar('Informe um limite válido.');
    renderizarOrcamentos();
    return;
  }
  if (valor > 0) estado.orcamentos[id] = valor;
  else delete estado.orcamentos[id];
  atualizarTudo();
}

function contaBancariaDaMeta(meta) {
  const ultimo = [...(meta.movimentos || [])].sort((a, b) =>
    b.data.localeCompare(a.data),
  )[0];
  const usada =
    ultimo &&
    estado.contas.find((c) => c.id === ultimo.contaId && !ehCartao(c));
  return usada || estado.contas.find((c) => !ehCartao(c)) || null;
}

function criarMeta(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeMeta').value.trim();
  const alvo = lerValor(document.getElementById('campoAlvoMeta').value);
  const brutoGuardado = document.getElementById('campoGuardadoMeta').value;
  const guardado = brutoGuardado.trim() ? lerValor(brutoGuardado) : 0;
  const conta = estado.contas.find(
    (c) => c.id === document.getElementById('campoContaMeta').value,
  );
  if (!nome) {
    notificar('Informe o nome da meta.');
    return;
  }
  if (!Number.isFinite(alvo) || alvo <= 0) {
    notificar('Informe um valor alvo maior que zero.');
    return;
  }
  if (!Number.isFinite(guardado) || guardado < 0) {
    notificar('Valor já guardado inválido.');
    return;
  }
  if (guardado > 0 && (!conta || ehCartao(conta))) {
    notificar('Escolha a conta bancária de onde sai o valor já guardado.');
    return;
  }
  const meta = {
    id: novoId(),
    nome: nome.slice(0, 60),
    alvo,
    atual: 0,
    reserva: document.getElementById('campoReservaMeta').checked,
    movimentos: [],
  };
  estado.metas.push(meta);
  if (guardado > 0) registrarMovimentoMeta(meta, 'guardar', guardado, conta);
  document.getElementById('formMeta').reset();
  atualizarTudo();
  notificar('Meta criada.');
}

function depositarMeta(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const meta = estado.metas.find((m) => m.id === formulario.dataset.meta);
  if (!meta) return;
  const valor = lerValor(formulario.elements.valor.value);
  if (!Number.isFinite(valor) || valor <= 0) {
    notificar('Informe um valor maior que zero.');
    return;
  }
  const conta = estado.contas.find(
    (c) => c.id === formulario.elements.conta.value,
  );
  if (!conta || ehCartao(conta)) {
    notificar('Escolha uma conta bancária.');
    return;
  }
  const retirar = formulario.elements.operacao.value === 'retirar';
  if (retirar && valor > meta.atual) {
    notificar('O valor é maior que o saldo guardado nesta meta.');
    return;
  }
  registrarMovimentoMeta(meta, retirar ? 'retirar' : 'guardar', valor, conta);
  formulario.reset();
  atualizarTudo();
  if (retirar) notificar(`Resgate registrado em ${conta.nome}.`);
  else if (meta.atual >= meta.alvo) notificar(`Meta "${meta.nome}" concluída.`);
  else notificar(`Valor guardado na meta e debitado de ${conta.nome}.`);
}

function editarMeta(id) {
  const meta = estado.metas.find((m) => m.id === id);
  if (!meta) return;
  const bruto = prompt('Nome da meta', meta.nome);
  if (bruto === null) return;
  const nome = bruto.trim();
  if (!nome) {
    notificar('Informe o nome da meta.');
    return;
  }
  const alvoBruto = prompt(
    `Valor alvo de ${nome} (R$)`,
    (meta.alvo / 100).toFixed(2).replace('.', ','),
  );
  if (alvoBruto === null) return;
  const alvo = lerValor(alvoBruto);
  if (!Number.isFinite(alvo) || alvo <= 0) {
    notificar('Informe um valor alvo maior que zero.');
    return;
  }
  meta.nome = nome.slice(0, 60);
  meta.alvo = alvo;
  atualizarTudo();
  notificar('Meta atualizada.');
}

function removerMeta(id) {
  const meta = estado.metas.find((m) => m.id === id);
  if (!meta) return;
  if (meta.atual > 0) {
    const conta = contaBancariaDaMeta(meta);
    if (!conta) {
      notificar('Crie uma conta bancária para receber o saldo desta meta.');
      return;
    }
    if (
      !confirm(
        `Excluir a meta "${meta.nome}"? Os ${moeda(meta.atual)} guardados voltam para ${conta.nome} como resgate.`,
      )
    )
      return;
    registrarMovimentoMeta(meta, 'retirar', meta.atual, conta);
  } else if (!confirm(`Excluir a meta "${meta.nome}"?`)) {
    return;
  }
  estado.metas = estado.metas.filter((m) => m.id !== id);
  atualizarTudo();
}
