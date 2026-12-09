const NOME_CATEGORIA_APORTE = 'Reservas e investimentos';
const NOME_CATEGORIA_RESGATE = 'Resgate de reserva';
const MESES_RESERVA_IDEAL = 6;

function categoriaDeMovimento(nome, tipo) {
  const existente = estado.categorias.find(
    (c) => c.tipo === tipo && c.nome === nome,
  );
  if (existente) return existente.id;
  const nova = { id: novoId(), nome, tipo };
  estado.categorias.push(nova);
  return nova.id;
}

function mediaMensalDespesas(mes, quantidadeMeses = 3) {
  let total = 0;
  for (let i = 1; i <= quantidadeMeses; i++) {
    total += lancamentosDoMes(deslocarMes(mes, -i))
      .filter((l) => l.tipo === 'despesa' && !l.interno)
      .reduce((soma, l) => soma + l.valor, 0);
  }
  return Math.round(total / quantidadeMeses);
}

function coberturaReserva(mes) {
  const total = estado.metas
    .filter((m) => m.reserva)
    .reduce((soma, m) => soma + m.atual, 0);
  const media = mediaMensalDespesas(mes);
  return { total, media, meses: media > 0 ? total / media : null };
}

function assinadoMovimento(movimento) {
  return movimento.tipo === 'guardar' ? movimento.valor : -movimento.valor;
}

// Saldo guardado em todas as metas numa data (ou agora, se ate for nulo).
// Valores anteriores ao historico de movimentos ficam como base fixa.
function saldoDasMetas(ate = null) {
  return estado.metas.reduce((soma, meta) => {
    const movimentos = meta.movimentos || [];
    const total = movimentos.reduce((s, mv) => s + assinadoMovimento(mv), 0);
    const base = meta.atual - total;
    const ateData = movimentos
      .filter((mv) => !ate || mv.data <= ate)
      .reduce((s, mv) => s + assinadoMovimento(mv), 0);
    return soma + base + ateData;
  }, 0);
}

// Cria o lancamento na conta e registra o movimento na meta.
function registrarMovimentoMeta(meta, tipo, valor, conta, data = hojeIso()) {
  const retirar = tipo === 'retirar';
  const lancamento = {
    id: novoId(),
    data,
    descricao: `${retirar ? 'Resgate' : 'Aporte'}: ${meta.nome}`.slice(0, 80),
    valor,
    tipo: retirar ? 'receita' : 'despesa',
    contaId: conta.id,
    contaDestinoId: null,
    categoriaId: categoriaDeMovimento(
      retirar ? NOME_CATEGORIA_RESGATE : NOME_CATEGORIA_APORTE,
      retirar ? 'receita' : 'despesa',
    ),
    pago: true,
    recorrenciaId: null,
    pagamentoFatura: false,
    parcela: null,
    interno: retirar ? 'resgate' : 'aporte',
  };
  estado.lancamentos.push(lancamento);
  meta.atual += retirar ? -valor : valor;
  meta.movimentos = [
    ...(meta.movimentos || []),
    {
      id: novoId(),
      data,
      tipo: retirar ? 'retirar' : 'guardar',
      valor,
      contaId: conta.id,
      lancamentoId: lancamento.id,
    },
  ];
  return lancamento;
}

function metaDoLancamento(lancamentoId) {
  for (const meta of estado.metas) {
    const movimento = (meta.movimentos || []).find(
      (mv) => mv.lancamentoId === lancamentoId,
    );
    if (movimento) return { meta, movimento };
  }
  return null;
}

function desfazerMovimentoMeta(lancamentoId) {
  const vinculo = metaDoLancamento(lancamentoId);
  if (!vinculo) return;
  const { meta, movimento } = vinculo;
  meta.atual -= assinadoMovimento(movimento);
  meta.movimentos = meta.movimentos.filter((mv) => mv !== movimento);
}

// Aplica a edicao de um lancamento vinculado a uma meta. Retorna false sem
// alterar nada se o novo valor deixar a meta negativa.
function sincronizarMovimentoMeta(original, novo) {
  const vinculo = metaDoLancamento(original.id);
  if (!vinculo) return true;
  const { meta, movimento } = vinculo;
  const atual =
    meta.atual -
    assinadoMovimento(movimento) +
    (movimento.tipo === 'guardar' ? novo.valor : -novo.valor);
  if (atual < 0) return false;
  meta.atual = atual;
  movimento.valor = novo.valor;
  movimento.data = novo.data;
  movimento.contaId = novo.contaId;
  return true;
}

function rotuloInterno(interno) {
  if (interno === 'aporte') return 'Aporte em meta';
  if (interno === 'resgate') return 'Resgate de meta';
  return 'Ajuste de saldo';
}
