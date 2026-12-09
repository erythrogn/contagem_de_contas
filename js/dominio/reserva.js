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
  const aporte = estado.categorias.find(
    (c) => c.tipo === 'despesa' && c.nome === NOME_CATEGORIA_APORTE,
  );
  let total = 0;
  for (let i = 1; i <= quantidadeMeses; i++) {
    total += lancamentosDoMes(deslocarMes(mes, -i))
      .filter(
        (l) => l.tipo === 'despesa' && (!aporte || l.categoriaId !== aporte.id),
      )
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
