function criarEstadoPadrao() {
  return {
    versao: 2,
    contas: [
      {
        id: novoId(),
        nome: 'Conta corrente',
        saldoInicial: 0,
        tipo: 'conta',
        limite: null,
      },
    ],
    categorias: CATEGORIAS_PADRAO.map((c) => ({
      id: novoId(),
      nome: c.nome,
      tipo: c.tipo,
    })),
    lancamentos: [],
    recorrencias: [],
    orcamentos: {},
    metas: [],
    painel: painelPadrao(),
  };
}

function normalizarEstado(dados) {
  if (
    !dados ||
    typeof dados !== 'object' ||
    !Array.isArray(dados.contas) ||
    !Array.isArray(dados.categorias) ||
    !Array.isArray(dados.lancamentos)
  )
    return null;
  const contas = dados.contas
    .filter((c) => c && typeof c.nome === 'string' && c.nome.trim())
    .map((c) => {
      const cartao = c.tipo === 'cartao';
      const limite = inteiroSeguro(c.limite);
      return {
        id: String(c.id || novoId()),
        nome: c.nome.trim().slice(0, 60),
        saldoInicial: inteiroSeguro(c.saldoInicial),
        tipo: cartao ? 'cartao' : 'conta',
        limite: cartao && limite > 0 ? limite : null,
      };
    });
  if (!contas.length) return null;
  const categorias = dados.categorias
    .filter(
      (c) =>
        c &&
        typeof c.nome === 'string' &&
        c.nome.trim() &&
        TIPOS_CATEGORIA.includes(c.tipo),
    )
    .map((c) => ({
      id: String(c.id || novoId()),
      nome: c.nome.trim().slice(0, 60),
      tipo: c.tipo,
    }));
  const idsContas = new Set(contas.map((c) => c.id));
  const idsCategorias = new Set(categorias.map((c) => c.id));
  const lancamentos = dados.lancamentos
    .filter(
      (l) =>
        l &&
        DATA_ISO.test(l.data) &&
        TIPOS_LANCAMENTO.includes(l.tipo) &&
        Number.isInteger(l.valor) &&
        l.valor > 0 &&
        idsContas.has(String(l.contaId)) &&
        (l.tipo === 'transferencia'
          ? idsContas.has(String(l.contaDestinoId))
          : idsCategorias.has(String(l.categoriaId))),
    )
    .map((l) => ({
      id: String(l.id || novoId()),
      data: l.data,
      descricao: String(l.descricao || '')
        .trim()
        .slice(0, 80),
      valor: l.valor,
      tipo: l.tipo,
      contaId: String(l.contaId),
      contaDestinoId:
        l.tipo === 'transferencia' ? String(l.contaDestinoId) : null,
      categoriaId: l.tipo === 'transferencia' ? null : String(l.categoriaId),
      pago: l.pago !== false,
      recorrenciaId: l.recorrenciaId ? String(l.recorrenciaId) : null,
      pagamentoFatura: l.pagamentoFatura === true,
      interno: ['aporte', 'resgate', 'ajuste'].includes(l.interno)
        ? l.interno
        : null,
      parcela:
        l.parcela && Number.isInteger(l.parcela.numero)
          ? { numero: l.parcela.numero, total: inteiroSeguro(l.parcela.total) }
          : null,
    }));
  const recorrencias = (
    Array.isArray(dados.recorrencias) ? dados.recorrencias : []
  )
    .filter(
      (r) =>
        r &&
        typeof r.descricao === 'string' &&
        r.descricao.trim() &&
        TIPOS_CATEGORIA.includes(r.tipo) &&
        idsContas.has(String(r.contaId)) &&
        idsCategorias.has(String(r.categoriaId)) &&
        Number.isInteger(r.valor) &&
        r.valor > 0 &&
        Number.isInteger(r.diaDoMes) &&
        MES_ISO.test(r.inicio) &&
        ['recorrente', 'parcelado'].includes(r.modo),
    )
    .map((r) => ({
      id: String(r.id || novoId()),
      descricao: r.descricao.trim().slice(0, 80),
      valor: r.valor,
      valorUltimaParcela:
        Number.isInteger(r.valorUltimaParcela) && r.valorUltimaParcela > 0
          ? r.valorUltimaParcela
          : null,
      tipo: r.tipo,
      contaId: String(r.contaId),
      categoriaId: String(r.categoriaId),
      diaDoMes: Math.min(31, Math.max(1, r.diaDoMes)),
      inicio: r.inicio,
      total: Number.isInteger(r.total) && r.total > 0 ? r.total : null,
      modo: r.modo,
      excluidos: Array.isArray(r.excluidos)
        ? r.excluidos.filter((x) => typeof x === 'string')
        : [],
    }));
  const orcamentos = {};
  if (dados.orcamentos && typeof dados.orcamentos === 'object') {
    Object.entries(dados.orcamentos).forEach(([id, valor]) => {
      if (idsCategorias.has(id) && Number.isInteger(valor) && valor > 0)
        orcamentos[id] = valor;
    });
  }
  const metas = (Array.isArray(dados.metas) ? dados.metas : [])
    .filter(
      (m) =>
        m &&
        typeof m.nome === 'string' &&
        m.nome.trim() &&
        Number.isInteger(m.alvo) &&
        m.alvo > 0,
    )
    .map((m) => ({
      id: String(m.id || novoId()),
      nome: m.nome.trim().slice(0, 60),
      alvo: m.alvo,
      atual: inteiroSeguro(m.atual) > 0 ? m.atual : 0,
      reserva: m.reserva === true,
      movimentos: (Array.isArray(m.movimentos) ? m.movimentos : [])
        .filter(
          (x) =>
            x &&
            DATA_ISO.test(x.data) &&
            ['guardar', 'retirar'].includes(x.tipo) &&
            Number.isInteger(x.valor) &&
            x.valor > 0,
        )
        .map((x) => ({
          id: String(x.id || novoId()),
          data: x.data,
          tipo: x.tipo,
          valor: x.valor,
          contaId: x.contaId ? String(x.contaId) : null,
          lancamentoId: x.lancamentoId ? String(x.lancamentoId) : null,
        })),
    }));
  return {
    versao: 2,
    contas,
    categorias,
    lancamentos,
    recorrencias,
    orcamentos,
    metas,
    painel: normalizarPainel(dados.painel),
  };
}
