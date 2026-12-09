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

function criarMeta(evento) {
  evento.preventDefault();
  const nome = document.getElementById('campoNomeMeta').value.trim();
  const alvo = lerValor(document.getElementById('campoAlvoMeta').value);
  if (!nome) {
    notificar('Informe o nome da meta.');
    return;
  }
  if (!Number.isFinite(alvo) || alvo <= 0) {
    notificar('Informe um valor alvo maior que zero.');
    return;
  }
  estado.metas.push({ id: novoId(), nome: nome.slice(0, 60), alvo, atual: 0 });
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
    notificar('Informe um valor maior que zero para guardar.');
    return;
  }
  meta.atual += valor;
  formulario.reset();
  atualizarTudo();
  notificar(
    meta.atual >= meta.alvo
      ? `Meta "${meta.nome}" concluída.`
      : 'Valor guardado na meta.',
  );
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
  if (!meta || !confirm(`Excluir a meta "${meta.nome}"?`)) return;
  estado.metas = estado.metas.filter((m) => m.id !== id);
  atualizarTudo();
}
