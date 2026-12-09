// Avisos derivados dos dados. Cada aviso leva a pagina onde o problema se resolve.
function listarAvisos(mes) {
  const avisos = [];
  const atrasados = estado.lancamentos.filter(
    (l) => statusLancamento(l) === 'atrasado',
  );
  if (atrasados.length)
    avisos.push({
      nivel: 'alerta',
      texto: `${atrasados.length} lançamento(s) atrasado(s)`,
      pagina: 'lancamentos',
    });

  const gastos = gastosPorCategoria(mes);
  estado.categorias
    .filter((c) => c.tipo === 'despesa' && estado.orcamentos[c.id])
    .forEach((c) => {
      const limite = estado.orcamentos[c.id];
      const gasto = gastos.get(c.id) || 0;
      if (gasto > limite)
        avisos.push({
          nivel: 'alerta',
          texto: `Orçamento de ${c.nome} estourado em ${moeda(gasto - limite)}`,
          pagina: 'planejamento',
        });
      else if (gasto >= limite * 0.8)
        avisos.push({
          nivel: 'atencao',
          texto: `Orçamento de ${c.nome} em ${Math.round((gasto / limite) * 100)}%`,
          pagina: 'planejamento',
        });
    });

  estado.contas.filter(ehCartao).forEach((cartao) => {
    const uso = usadoNoCartao(cartao.id);
    if (uso >= cartao.limite * 0.8)
      avisos.push({
        nivel: uso > cartao.limite ? 'alerta' : 'atencao',
        texto: `${cartao.nome} usou ${Math.round((uso / cartao.limite) * 100)}% do limite`,
        pagina: 'cartoes',
      });
    const fatura = faturaDoMes(cartao, mes);
    if (fatura.saldo > 0)
      avisos.push({
        nivel: 'info',
        texto: `Fatura de ${cartao.nome} a pagar: ${moeda(fatura.saldo)}`,
        pagina: 'cartoes',
      });
  });

  const duplicadas = recorrenciasDuplicadas().length;
  if (duplicadas)
    avisos.push({
      nivel: 'atencao',
      texto: `${duplicadas} recorrência(s) duplicada(s)`,
      pagina: 'recorrencias',
    });

  const pendentes = pendentesDoMes(mes);
  if (pendentes.pagar > 0)
    avisos.push({
      nivel: 'info',
      texto: `A pagar neste mês: ${moeda(pendentes.pagar)}`,
      pagina: 'lancamentos',
    });

  estado.metas
    .filter((m) => m.atual >= m.alvo)
    .forEach((m) =>
      avisos.push({
        nivel: 'info',
        texto: `Meta "${m.nome}" atingida`,
        pagina: 'planejamento',
      }),
    );
  return avisos;
}
